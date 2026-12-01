import { Injectable, NotFoundException } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { FindCourseByNameService } from '../../../academic/core/application/find-course-by-name.service';
import { CreateInterestedStudentDto } from '../../api/dtos/create-interested-student.dto';

@Injectable()
export class CreateInterestedStudentService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly findCourseByNameService: FindCourseByNameService,
  ) {}

  async execute(dto: CreateInterestedStudentDto): Promise<Student> {
    const course = await this.findCourseByNameService.execute(dto.courseName);

    if (!course) {
      throw new NotFoundException(
        `Course with name '${dto.courseName}' not found`,
      );
    }

    const student = new Student({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      courseOfInterestId: BigInt(course.id!),
      status: StudentStatus.INTERESSADO,
    });

    return this.studentRepository.create(student);
  }
}
