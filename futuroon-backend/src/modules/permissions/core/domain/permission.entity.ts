import { UserRole } from './enums/user-role.enum';

export interface PermissionProps {
  id?: number;
  module: UserRole;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Permission {
  id?: number;
  module: UserRole;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(props: PermissionProps) {
    this.id = props.id;
    this.module = props.module;
    this.description = props.description ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this.updatedAt = props.updatedAt ?? new Date();
  }
}
