import { User, UserProps } from '../domain/user.entity';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';

export interface UserListFilters {
  role?: UserRole;
  search?: string;
  status?: boolean;
}

export interface InstructorDirectoryFilters {
  page: number;
  pageSize: number;
  search?: string;
  status?: boolean;
}

export interface InstructorDirectoryItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
  classesCount: number;
  activeClassesCount: number;
}

export interface InstructorDirectorySummary {
  total: number;
  active: number;
  withClasses: number;
}

export interface InstructorDirectoryResult {
  items: InstructorDirectoryItem[];
  total: number;
  summary: InstructorDirectorySummary;
}

export interface InstructorDetailsClass {
  id: string;
  code: string;
  status: string;
  startDate: Date;
  endDate: Date;
  syllabusTitle: string;
}

export interface InstructorDetailsResult {
  id: string;
  name: string;
  socialName: string | null;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
  cpf: string | null;
  birthDate: Date | null;
  classes: InstructorDetailsClass[];
}

export abstract class IUserRepository {
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;

  abstract createInvite(
    email: string,
    name: string,
    socialName: string | null | undefined,
    passwordHash: string,
    roles: UserRole[],
    mustChangePassword?: boolean,
  ): Promise<User>;

  abstract findAll(): Promise<User[]>;

  abstract findAllWithFilters(filters: UserListFilters): Promise<User[]>;

  abstract findPending(): Promise<User[]>;

  abstract findByRole(role: UserRole): Promise<User[]>;

  abstract findInstructorDirectory(
    filters: InstructorDirectoryFilters,
  ): Promise<InstructorDirectoryResult>;

  abstract findInstructorDetails(
    userId: string,
  ): Promise<InstructorDetailsResult | null>;

  abstract updatePassword(
    userId: string,
    passwordHash: string,
    mustChangePassword?: boolean,
  ): Promise<void>;

  abstract updateUser(userId: string, data: Partial<UserProps>): Promise<void>;

  abstract updateRoles(userId: string, roles: UserRole[]): Promise<void>;

  abstract deleteById(userId: string): Promise<void>;
}
