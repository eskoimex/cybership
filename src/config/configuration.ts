import { registerAs } from "@nestjs/config";

export const configFactory = () => ({
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "3000", 10),

  ups: {
    baseUrl: process.env.UPS_BASE_URL,
    authUrl: process.env.UPS_AUTH_URL,
    clientId: process.env.UPS_CLIENT_ID,
    clientSecret: process.env.UPS_CLIENT_SECRET,
    accountNumber: process.env.UPS_ACCOUNT_NUMBER,
    tokenCacheTtl: parseInt(process.env.UPS_TOKEN_CACHE_TTL || "3600", 10),
  },

  http: {
    timeout: parseInt(process.env.HTTP_TIMEOUT || "30000", 10),
    maxRetries: parseInt(process.env.HTTP_MAX_RETRIES || "3", 10),
  },

  logging: {
    level: process.env.LOG_LEVEL || "info",
  },
});

export default registerAs("config", configFactory);
