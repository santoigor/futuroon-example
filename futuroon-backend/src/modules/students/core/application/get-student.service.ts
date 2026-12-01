import { Injectable, NotFoundException } from '@nestjs/common';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';

@Injectable()
export class GetStudentService {
  constructor(private readonly studentRepository: IStudentRepository) {}

  async execute(id: string): Promise<Student> {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    return student;
  }
}
