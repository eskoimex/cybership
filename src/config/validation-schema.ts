import * as Joi from "joi";

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),
  PORT: Joi.number().default(3000),

  UPS_BASE_URL: Joi.string().uri().required(),
  UPS_AUTH_URL: Joi.string().uri().required(),
  UPS_CLIENT_ID: Joi.string().required(),
  UPS_CLIENT_SECRET: Joi.string().required(),
  UPS_ACCOUNT_NUMBER: Joi.string().required(),
  UPS_TOKEN_CACHE_TTL: Joi.number().default(3600),

  HTTP_TIMEOUT: Joi.number().default(30000),
  HTTP_MAX_RETRIES: Joi.number().default(3),

  LOG_LEVEL: Joi.string()
    .valid("error", "warn", "info", "debug", "verbose")
    .default("info"),
});
