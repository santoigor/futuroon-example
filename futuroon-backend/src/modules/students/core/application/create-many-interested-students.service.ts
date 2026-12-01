import { Injectable } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { FindCourseByNameService } from '../../../academic/core/application/find-course-by-name.service';
import { CreateInterestedStudentDto } from '../../api/dtos/create-interested-student.dto';

export interface CreateManyResult {
  created: Student[];
  errors: Array<{ index: number; name: string; error: string }>;
}

@Injectable()
export class CreateManyInterestedStudentsService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly findCourseByNameService: FindCourseByNameService,
  ) {}

  async execute(dtos: CreateInterestedStudentDto[]): Promise<CreateManyResult> {
    const created: Student[] = [];
    const errors: Array<{ index: number; name: string; error: string }> = [];

    for (let i = 0; i < dtos.length; i++) {
      const dto = dtos[i];
      try {
        const course = await this.findCourseByNameService.execute(
          dto.courseName,
        );

        if (!course) {
          errors.push({
            index: i,
            name: dto.name,
            error: `Course with name '${dto.courseName}' not found`,
          });
          continue;
        }

        const student = new Student({
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          courseOfInterestId: BigInt(course.id!),
          status: StudentStatus.INTERESSADO,
        });

        const createdStudent = await this.studentRepository.create(student);
        created.push(createdStudent);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error';
        errors.push({
          index: i,
          name: dto.name,
          error: errorMessage,
        });
      }
    }

    return { created, errors };
  }
}
