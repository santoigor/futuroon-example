import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { IPermissionRepository } from '../../core/ports/permission-repository.port';
import { Permission } from '../../core/domain/permission.entity';
import { UserRole } from '../../core/domain/enums/user-role.enum';

@Injectable()
export class PrismaPermissionRepository implements IPermissionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Permission[]> {
    const rawPermissions = await this.prisma.permission.findMany();

    return rawPermissions.map((raw) => {
      return new Permission({
        id: raw.id,
        module: raw.module as UserRole,
        description: raw.description,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      });
    });
  }
}
