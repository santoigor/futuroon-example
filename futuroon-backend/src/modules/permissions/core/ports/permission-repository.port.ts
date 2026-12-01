import { Permission } from '../domain/permission.entity';

export abstract class IPermissionRepository {
  abstract findAll(): Promise<Permission[]>;
}
