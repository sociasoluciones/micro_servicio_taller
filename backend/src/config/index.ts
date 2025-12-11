import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  quiterApi: {
    baseUrl: process.env.QUITER_API_BASE_URL || 'https://qis.quiter.com/qis',
    clientId: process.env.QUITER_CLIENT_ID || '',
    clientSecret: process.env.QUITER_CLIENT_SECRET || '',
    code: process.env.QUITER_CODE || '',
    oauthTokenUrl: '/oauth/token',
  },
  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  },
  admin: {
    username: process.env.ADMIN_USERNAME || '',
    password: process.env.ADMIN_PASSWORD || '',
    jwtSecret: process.env.ADMIN_JWT_SECRET || '',
  },
  dealer: {
    jwtSecret: process.env.DEALER_JWT_SECRET || '',
  },
};
