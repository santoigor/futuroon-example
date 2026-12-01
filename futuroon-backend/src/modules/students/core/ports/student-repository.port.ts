import type { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';

export interface FindAllOptions {
  page: number;
  pageSize: number;
  status?: StudentStatus;
  search?: string;
  orderBy: 'name' | 'status' | 'createdAt' | 'updatedAt';
  order: 'asc' | 'desc';
}

export interface FindAllResult {
  data: Student[];
  total: number;
}

export interface StudentLookupResult {
  id: string;
  name: string;
}

export abstract class IStudentRepository {
  abstract create(student: Student): Promise<Student>;
  abstract update(student: Student): Promise<Student>;
  abstract findById(id: string): Promise<Student | null>;
  abstract findByEmail(email: string): Promise<Student | null>;
  abstract findAllLookup(): Promise<StudentLookupResult[]>;
  abstract findAll(options: FindAllOptions): Promise<FindAllResult>;
  abstract findByCpf(cpf: string): Promise<Student | null>;
}
