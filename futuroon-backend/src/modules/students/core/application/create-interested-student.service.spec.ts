import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FindCourseByNameService } from '../../../academic/core/application/find-course-by-name.service';
import { Course } from '../../../academic/core/domain/course.entity';
import { CreateInterestedStudentDto } from '../../api/dtos/create-interested-student.dto';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { IStudentRepository } from '../ports/student-repository.port';
import { CreateInterestedStudentService } from './create-interested-student.service';

describe('CreateInterestedStudentService', () => {
  let service: CreateInterestedStudentService;
  let studentRepository: IStudentRepository;
  let findCourseByNameService: FindCourseByNameService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateInterestedStudentService,
        {
          provide: IStudentRepository,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: FindCourseByNameService,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CreateInterestedStudentService>(
      CreateInterestedStudentService,
    );
    studentRepository = module.get<IStudentRepository>(IStudentRepository);
    findCourseByNameService = module.get<FindCourseByNameService>(
      FindCourseByNameService,
    );
  });

  it('should create an interested student successfully', async () => {
    const dto: CreateInterestedStudentDto = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      age: 18,
      courseName: 'Engineering',
    };

    const course = new Course({ id: 1n, name: 'Engineering' });
    const student = new Student({
      id: 'uuid',
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      courseOfInterestId: 1n,
      status: StudentStatus.INTERESSADO,
    });

    jest.spyOn(findCourseByNameService, 'execute').mockResolvedValue(course);
    jest.spyOn(studentRepository, 'create').mockResolvedValue(student);

    const result = await service.execute(dto);

    expect(result).toBeDefined();
    expect(result.status).toBe(StudentStatus.INTERESSADO);
    expect(result.courseOfInterestId).toBe(1n);
    expect(studentRepository.create).toHaveBeenCalled();
  });

  it('should throw NotFoundException if course is not found', async () => {
    const dto: CreateInterestedStudentDto = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      age: 18,
      courseName: 'Unknown',
    };

    jest.spyOn(findCourseByNameService, 'execute').mockResolvedValue(null);

    await expect(service.execute(dto)).rejects.toThrow(NotFoundException);
  });
});
