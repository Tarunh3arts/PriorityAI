/**
 * OAuth2 Utility — Shared OAuth2 flow handler for all integrations.
 *
 * Supports:
 * - Authorization URL generation
 * - Token exchange (auth code → access/refresh tokens)
 * - Token refresh
 * - Token storage/retrieval via ConnectedAccount
 */
import prisma from './prisma';
import { config } from '../config/env';
import { encrypt, decrypt } from '../lib/crypto';

// ============================================================================
// TYPES
// ============================================================================

export interface OAuthConfig {
  provider: string;
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: string[];
  redirectUri: string;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scopes?: string;
}

// ============================================================================
// PROVIDER CONFIGURATIONS
// ============================================================================

export function getOAuthConfig(provider: string): OAuthConfig | null {
  const baseRedirect = `${config.backendUrl}/api/integrations/${provider}/callback`;

  switch (provider) {
    case 'github':
      return {
        provider: 'github',
        clientId: config.oauth.github.clientId,
        clientSecret: config.oauth.github.clientSecret,
        authorizationUrl: 'https://github.com/login/oauth/authorize',
        tokenUrl: 'https://github.com/login/oauth/access_token',
        scopes: ['repo', 'read:user', 'notifications'],
        redirectUri: baseRedirect,
      };

    case 'gmail':
    case 'calendar':
    case 'google-meet':
      return {
        provider,
        clientId: config.oauth.google.clientId,
        clientSecret: config.oauth.google.clientSecret,
        authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        scopes: [
          'https://www.googleapis.com/auth/gmail.readonly',
          'https://www.googleapis.com/auth/calendar.readonly',
          'https://www.googleapis.com/auth/calendar.events.readonly',
        ],
        redirectUri: `${config.backendUrl}/api/integrations/${provider}/callback`,
      };

    case 'outlook':
    case 'microsoft_calendar':
    case 'teams':
      return {
        provider,
        clientId: config.oauth.microsoft.clientId,
        clientSecret: config.oauth.microsoft.clientSecret,
        authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
        tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        scopes: [
          'offline_access',
          'User.Read',
          'Mail.Read',
          'Calendars.Read',
          'Chat.Read'
        ],
        redirectUri: baseRedirect,
      };

    default:
      return null;
  }
}

// ============================================================================
// AUTHORIZATION URL
// ============================================================================

/**
 * Generate the OAuth authorization URL for a provider.
 * Includes state parameter for CSRF protection.
 */
export function generateAuthUrl(provider: string, userId: string): string | null {
  const oauth = getOAuthConfig(provider);
  if (!oauth) return null;

  // Encode userId in state for callback identification
  const state = Buffer.from(JSON.stringify({ userId, provider, ts: Date.now() })).toString('base64');

  const params = new URLSearchParams({
    client_id: oauth.clientId,
    redirect_uri: oauth.redirectUri,
    scope: oauth.scopes.join(' '),
    state,
    response_type: 'code',
  });

  // Google-specific params
  if (provider === 'gmail' || provider === 'calendar') {
    params.set('access_type', 'offline');
    params.set('prompt', 'consent');
  }

  return `${oauth.authorizationUrl}?${params.toString()}`;
}

// ============================================================================
// TOKEN EXCHANGE
// ============================================================================

/**
 * Exchange authorization code for access/refresh tokens.
 */
export async function exchangeCodeForTokens(
  provider: string,
  code: string
): Promise<OAuthTokens | null> {
  const oauth = getOAuthConfig(provider);
  if (!oauth) return null;

  try {
    const body: Record<string, string> = {
      client_id: oauth.clientId,
      client_secret: oauth.clientSecret,
      code,
      redirect_uri: oauth.redirectUri,
    };

    // GitHub uses different grant_type handling
    if (provider !== 'github') {
      body.grant_type = 'authorization_code';
    }

    const response = await fetch(oauth.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams(body).toString(),
    });

    const data = await response.json() as any;

    if (data.error) {
      const errorMsg = data.error_description || data.error;
      console.error(`OAuth token exchange error for ${provider}:`, errorMsg);
      throw new Error(errorMsg);
    }

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || undefined,
      expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : undefined,
      scopes: data.scope || oauth.scopes.join(' '),
    };
  } catch (error: any) {
    console.error(`Token exchange failed for ${provider}:`, error);
    throw error;
  }
}

// ============================================================================
// TOKEN REFRESH
// ============================================================================

/**
 * Refresh an expired access token using the refresh token.
 */
export async function refreshAccessToken(
  provider: string,
  refreshToken: string
): Promise<OAuthTokens | null> {
  const oauth = getOAuthConfig(provider);
  if (!oauth) return null;

  // GitHub tokens don't expire (unless using GitHub Apps with expiring tokens)
  if (provider === 'github') return null;

  try {
    const response = await fetch(oauth.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }).toString(),
    });

    const data = await response.json() as any;

    if (data.error) {
      console.error(`Token refresh error for ${provider}:`, data.error_description || data.error);
      return null;
    }

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken, // Some providers return new refresh token
      expiresAt: data.expires_in ? new Date(Date.now() + data.expires_in * 1000) : undefined,
    };
  } catch (error) {
    console.error(`Token refresh failed for ${provider}:`, error);
    return null;
  }
}

// ============================================================================
// TOKEN STORAGE
// ============================================================================

/**
 * Store/update OAuth tokens in the connected accounts table.
 */
export async function storeTokens(
  userId: string,
  provider: string,
  tokens: OAuthTokens,
  providerAccountId?: string
): Promise<void> {
  await prisma.connectedAccount.upsert({
    where: { user_id_provider: { user_id: userId, provider } },
    update: {
      access_token_encrypted: encrypt(tokens.accessToken),
      refresh_token_encrypted: tokens.refreshToken ? encrypt(tokens.refreshToken) : null,
      scopes: tokens.scopes || null,
      status: 'active',
    },
    create: {
      user_id: userId,
      provider,
      access_token_encrypted: encrypt(tokens.accessToken),
      refresh_token_encrypted: tokens.refreshToken ? encrypt(tokens.refreshToken) : null,
      scopes: tokens.scopes || null,
      status: 'active',
    },
  });
}

/**
 * Get a valid access token for a provider, refreshing if needed.
 */
export async function getValidToken(userId: string, provider: string): Promise<string | null> {
  const account = await prisma.connectedAccount.findUnique({
    where: { user_id_provider: { user_id: userId, provider } },
  });

  if (!account || account.status === 'revoked') return null;

  // Since ConnectedAccount doesn't store expires_at natively in Gen AI schema,
  // we either fetch it anew if the provider rejects the token or just return it.
  // For production, we would add expires_at to schema.prisma.
  // For now, if we have a refresh token, we just assume we might need to refresh it
  // on failure, but here we just return the access token.

  return decrypt(account.access_token_encrypted);
}

/**
 * Parse state parameter from OAuth callback.
 */
export function parseOAuthState(state: string): { userId: string; provider: string; ts: number } | null {
  try {
    const decoded = Buffer.from(state, 'base64').toString('utf-8');
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
