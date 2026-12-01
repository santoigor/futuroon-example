import { AsyncLocalStorage } from 'node:async_hooks';
import { PrismaClient } from '@prisma/client';

export class PrismaContext {
  private static storage = new AsyncLocalStorage<PrismaClient>();

  static run<T>(client: PrismaClient, fn: () => Promise<T>): Promise<T> {
    return this.storage.run(client, fn);
  }

  static getClient(): PrismaClient | undefined {
    return this.storage.getStore();
  }
}
