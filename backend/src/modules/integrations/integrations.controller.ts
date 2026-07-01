import { Request, Response } from 'express';
import { integrationsService } from './integrations.service';
import { generateAuthUrl, exchangeCodeForTokens, storeTokens, parseOAuthState } from '../../services/oauth.service';
import { handleAppError } from '../../middleware/errorHandler';
import type { AuthRequest } from '../../middleware/auth';

export const integrationsController = {
  async startOAuth(req: Request, res: Response) {
    try {
      const { provider } = req.params;
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).send('userId is required');
      }

      const url = generateAuthUrl(provider, userId);
      if (!url) {
        return res.status(400).send('Invalid provider or missing configuration');
      }

      res.redirect(url);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async handleOAuthCallback(req: Request, res: Response) {
    try {
      const { provider } = req.params;
      const { code, state, error } = req.query;

      if (error) {
        return res.status(400).send(`OAuth error: ${error}`);
      }

      if (!code || !state) {
        return res.status(400).send('Missing code or state');
      }

      const parsedState = parseOAuthState(state as string);
      if (!parsedState) {
        return res.status(400).send('Invalid state parameter');
      }

      let tokens;
      try {
        tokens = await exchangeCodeForTokens(provider, code as string);
      } catch (exchangeErr: any) {
        return res.status(400).send(`Failed to exchange tokens: ${exchangeErr.message}`);
      }

      if (!tokens) {
        return res.status(400).send('Failed to exchange tokens (unknown reason)');
      }

      await storeTokens(parsedState.userId, provider, tokens);

      // Return a script that closes the popup window and notifies the parent window
      res.send(`
        <html>
          <body>
            <p>Authentication successful! You can close this window.</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'oauth_success', provider: '${provider}' }, '*');
                window.close();
              }
            </script>
          </body>
        </html>
      `);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async connect(req: AuthRequest, res: Response) {
    try {
      const { provider } = req.params;
      const result = await integrationsService.connect(req.userId!, provider);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async disconnect(req: AuthRequest, res: Response) {
    try {
      const { provider } = req.params;
      const result = await integrationsService.disconnect(req.userId!, provider);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async getStatus(req: AuthRequest, res: Response) {
    try {
      const result = await integrationsService.getStatus(req.userId!);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async syncProvider(req: AuthRequest, res: Response) {
    try {
      const { provider } = req.params;
      const result = await integrationsService.syncProvider(req.userId!, provider);
      res.json(result);
    } catch (err) {
      handleAppError(err, res);
    }
  },

  async syncAll(req: AuthRequest, res: Response) {
    try {
      const results = await integrationsService.syncAll(req.userId!);
      res.json(results);
    } catch (err) {
      handleAppError(err, res);
    }
  },
};
