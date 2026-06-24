import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  jwtSecret: process.env.JWT_SECRET || 'super-secret-jwt-key-replace-in-production',
  jwtExpiresIn: '24h',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  bcryptSaltRounds: 10,
  encryptionKey: process.env.ENCRYPTION_KEY || '9a3c7f2b1d6e4f8a0c5b9d2e1f4a7c0b9a3c7f2b1d6e4f8a0c5b9d2e1f4a7c0b', // 32 bytes hex
};
