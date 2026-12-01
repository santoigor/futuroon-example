import * as dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envFile = process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : '.env';

dotenv.config({ path: envFile, override: true });

export const envSchema = z.object({
  DATABASE_URL: z.url(),
  PORT: z.coerce.number().optional().default(3333),
  NODE_ENV: z
    .enum(['development', 'test', 'production', 'staging', 'homologation'])
    .default('development'),
  DIRECT_URL: z.url().optional(),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  POSTGRES_DB: z.string().optional(),
  POSTGRES_USER: z.string().optional(),
  POSTGRES_PASSWORD: z.string().optional(),

  DEVELOPER_EMAIL_1: z.email(),
  DEVELOPER_DEFAULT_PASSWORD: z.string().min(6),
  DEVELOPER_EVENTS_MAX: z.coerce.number().int().min(10).max(5000).default(300),
  DEVELOPER_EVENTS_DEFAULT_LIMIT: z.coerce
    .number()
    .int()
    .min(1)
    .max(500)
    .default(50),

  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string(),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  API_KEY:
    process.env.NODE_ENV === 'development'
      ? z.string().min(10).optional()
      : z.string().min(10),
  APP_IMAGE: z.string().optional(),
  API_VERSION: z.string().default('unknown'),
});

export type Env = z.infer<typeof envSchema>;

const _env = envSchema.safeParse(process.env);

if (_env.success === false) {
  console.error(
    `❌ Invalid environment variables no arquivo ${envFile}:`,
    z.treeifyError ? z.treeifyError(_env.error) : _env.error.format(),
  );
  throw new Error('Invalid environment variables');
}

export const env = _env.data;
