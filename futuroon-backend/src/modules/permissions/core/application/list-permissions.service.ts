import { Injectable } from '@nestjs/common';
import { Permission } from '../domain/permission.entity';
import { IPermissionRepository } from '../ports/permission-repository.port';

@Injectable()
export class ListPermissionsService {
  constructor(private readonly permissionRepo: IPermissionRepository) {}

  async execute(): Promise<Permission[]> {
    return this.permissionRepo.findAll();
  }
}
