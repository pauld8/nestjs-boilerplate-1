import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
  PORT: Joi.number().required(),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  BUGSNAG_API_KEY: Joi.string().required(),
  APP_VERSION: Joi.string().required(),
  JWT_SECRET: Joi.string().required(),
  JWT_ACCESS_TOKEN_EXPIRATION: Joi.number().required(),
  JWT_REFRESH_TOKEN_SECRET: Joi.string().required(),
  JWT_REFRESH_TOKEN_EXPIRATION: Joi.number().required(),
});

export const config = () => ({
  port: process.env.PORT,
  nodeEnv: process.env.NODE_ENV,
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
  isTest: process.env.NODE_ENV === 'test',
  bugsnagApiKey: process.env.BUGSNAG_API_KEY,
  appVersion: process.env.APP_VERSION,
  jwtSecret: String(process.env.JWT_SECRET),
  jwtExpirationTime: Number(process.env.JWT_ACCESS_TOKEN_EXPIRATION),

  jwtRefreshTokenSecret: String(process.env.JWT_REFRESH_TOKEN_SECRET),
  jwtRefreshTokenExpirationTime: Number(
    process.env.JWT_REFRESH_TOKEN_EXPIRATION,
  ),
});
