import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PrismaTransactionManager } from './prisma-transaction-manager.adapter';
import { ITransactionManager } from '../../core/ports/transaction-manager.port';

@Global()
@Module({
  providers: [
    PrismaService,
    {
      provide: ITransactionManager,
      useClass: PrismaTransactionManager,
    },
  ],
  exports: [PrismaService, ITransactionManager],
})
export class DatabaseModule {}
