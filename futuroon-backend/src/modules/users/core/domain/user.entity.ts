import { EducationalLevel } from './educational-level.entity';

export interface UserProps {
  id?: string;
  email: string;
  name: string;
  socialName?: string | null;
  passwordHash: string | null;
  googleId?: string | null;
  isActive: boolean;
  mustChangePassword?: boolean;
  roles?: string[];
  personalInformationId?: string | null;
  educationalLevelId?: number | null;
  educationalLevel?: EducationalLevel | null;
  createdAt?: Date;
  updatedAt?: Date;
  phone?: string | null;
}

export class User {
  id: string;
  email: string;
  name: string;
  socialName?: string | null;
  passwordHash: string | null;
  isActive: boolean;
  mustChangePassword: boolean;
  roles: string[];
  personalInformationId: string | null;
  educationalLevelId?: number | null;
  educationalLevel?: EducationalLevel | null;
  createdAt: Date;
  updatedAt: Date;

  phone?: string | null;

  constructor(props: UserProps) {
    Object.assign(this, props);
    this.mustChangePassword = props.mustChangePassword ?? false;
    this.roles = props.roles ?? [];
    this.personalInformationId = props.personalInformationId ?? null;
    this.educationalLevelId = props.educationalLevelId ?? null;
    this.educationalLevel = props.educationalLevel ?? null;
    this.phone = props.phone ?? null;
    this.socialName = props.socialName ?? null;
  }

  hasRole(role: string): boolean {
    return this.roles.includes(role);
  }

  get isPendingSetup(): boolean {
    return this.passwordHash === null || this.mustChangePassword;
  }
}
