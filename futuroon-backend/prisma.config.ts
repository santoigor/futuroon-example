import * as dotenv from 'dotenv';
import { defineConfig } from 'prisma/config';

dotenv.config();

const envFile = process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : '.env';

dotenv.config({ path: envFile, override: true });

if (!process.env.DATABASE_URL) {
  throw new Error(
    `Erro: DATABASE_URL não encontrada no arquivo ${envFile}. Verifique suas variáveis.`,
  );
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
