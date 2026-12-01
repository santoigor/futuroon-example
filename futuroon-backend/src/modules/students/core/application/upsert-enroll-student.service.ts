import { Injectable, NotFoundException } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { FindCourseByNameService } from '@/modules/academic/core/application/find-course-by-name.service';

export interface UpsertEnrollStudentInput {
  name: string;
  socialName?: string;
  email: string;
  phone: string;
  cpf: string;
  courseName: string;
  educationalLevelId: number;
  allergies?: string;
}

@Injectable()
export class UpsertEnrollStudentService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly findCourseByNameService: FindCourseByNameService,
  ) {}

  async execute(input: UpsertEnrollStudentInput): Promise<Student> {
    const course = await this.findCourseByNameService.execute(input.courseName);

    if (!course) {
      throw new NotFoundException(
        `Course with name '${input.courseName}' not found`,
      );
    }

    const courseOfInterestId = BigInt(course.id!);
    const existing = await this.studentRepository.findByCpf(input.cpf);

    if (!existing) {
      const student = new Student({
        name: input.name,
        socialName: input.socialName,
        email: input.email,
        phone: input.phone,
        courseOfInterestId,
        educationalLevelId: input.educationalLevelId,
        status: StudentStatus.MATRICULADO,
        allergies: input.allergies,
      });

      return this.studentRepository.create(student);
    }

    existing.name = input.name;
    existing.socialName = input.socialName;
    existing.email = input.email;
    existing.phone = input.phone;
    existing.courseOfInterestId = courseOfInterestId;
    existing.educationalLevelId = input.educationalLevelId;
    existing.status = StudentStatus.MATRICULADO;
    existing.allergies = input.allergies;

    return this.studentRepository.update(existing);
  }
}
