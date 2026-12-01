import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { PrismaContext } from './prisma-context';
import { ITransactionManager } from '../../core/ports/transaction-manager.port';

@Injectable()
export class PrismaTransactionManager implements ITransactionManager {
  constructor(private readonly prisma: PrismaService) {}

  async run<T>(callback: () => Promise<T>): Promise<T> {
    return this.prisma.$transaction(
      async (tx) => {
        // Cast necessário pois o tx do $transaction é um TransactionClient,
        // mas compatível com PrismaClient para fins de queries
        return PrismaContext.run(tx as PrismaClient, callback);
      },
      {
        maxWait: 10_000,
        timeout: 15_000,
      },
    );
  }
}
