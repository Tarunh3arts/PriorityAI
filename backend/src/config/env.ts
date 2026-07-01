import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  jwtSecret: process.env.JWT_SECRET || 'super-secret-jwt-key-replace-in-production',
  jwtExpiresIn: '24h',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:4000',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  bcryptSaltRounds: 10,
  encryptionKey: process.env.ENCRYPTION_KEY || '9a3c7f2b1d6e4f8a0c5b9d2e1f4a7c0b9a3c7f2b1d6e4f8a0c5b9d2e1f4a7c0b', // 32 bytes hex
  oauth: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
    microsoft: {
      clientId: process.env.MS_CLIENT_ID || '',
      clientSecret: process.env.MS_CLIENT_SECRET || '',
      tenantId: process.env.MS_TENANT_ID || 'common',
      redirectUri: process.env.MS_REDIRECT_URI || 'http://localhost:5000/auth/microsoft/callback',
    }
  }
};
