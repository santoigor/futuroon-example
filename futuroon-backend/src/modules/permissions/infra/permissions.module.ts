import { Module } from '@nestjs/common';
import { PermissionsController } from '../api/permissions.controller';
import { ListPermissionsService } from '../core/application/list-permissions.service';
import { PrismaPermissionRepository } from './database/prisma-permission-repository.adapter';
import { IPermissionRepository } from '../core/ports/permission-repository.port';

@Module({
  controllers: [
    PermissionsController,
    // Controllers
  ],
  providers: [
    {
      provide: IPermissionRepository,
      useClass: PrismaPermissionRepository,
    },
    ListPermissionsService,
    // Providers
  ],
})
export class PermissionsModule {}
