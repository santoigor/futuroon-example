import { Test, TestingModule } from '@nestjs/testing';
import { FindCourseByNameService } from '../../../academic/core/application/find-course-by-name.service';
import { Course } from '../../../academic/core/domain/course.entity';
import { CreateInterestedStudentDto } from '../../api/dtos/create-interested-student.dto';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { IStudentRepository } from '../ports/student-repository.port';
import { CreateManyInterestedStudentsService } from './create-many-interested-students.service';

describe('CreateManyInterestedStudentsService', () => {
  let service: CreateManyInterestedStudentsService;
  let studentRepository: IStudentRepository;
  let findCourseByNameService: FindCourseByNameService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateManyInterestedStudentsService,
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

    service = module.get<CreateManyInterestedStudentsService>(
      CreateManyInterestedStudentsService,
    );
    studentRepository = module.get<IStudentRepository>(IStudentRepository);
    findCourseByNameService = module.get<FindCourseByNameService>(
      FindCourseByNameService,
    );
  });

  it('should create multiple interested students successfully', async () => {
    const dtos: CreateInterestedStudentDto[] = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        age: 18,
        courseName: 'Engineering',
      },
      {
        name: 'Jane Doe',
        email: 'jane@example.com',
        phone: '0987654321',
        age: 21,
        courseName: 'Engineering',
      },
    ];

    const course = new Course({ id: 1n, name: 'Engineering' });

    jest.spyOn(findCourseByNameService, 'execute').mockResolvedValue(course);
    jest
      .spyOn(studentRepository, 'create')
      .mockImplementation(async (student) => {
        return new Student({
          ...student,
          id: `uuid-${student.name}`,
        });
      });

    const result = await service.execute(dtos);

    expect(result.created).toHaveLength(2);
    expect(result.errors).toHaveLength(0);
    expect(result.created[0].name).toBe('John Doe');
    expect(result.created[1].name).toBe('Jane Doe');
    expect(result.created[0].status).toBe(StudentStatus.INTERESSADO);
    expect(studentRepository.create).toHaveBeenCalledTimes(2);
  });

  it('should handle partial failures when some courses are not found', async () => {
    const dtos: CreateInterestedStudentDto[] = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        age: 18,
        courseName: 'Engineering',
      },
      {
        name: 'Jane Doe',
        email: 'jane@example.com',
        phone: '0987654321',
        age: 21,
        courseName: 'Unknown Course',
      },
    ];

    const course = new Course({ id: 1n, name: 'Engineering' });

    jest
      .spyOn(findCourseByNameService, 'execute')
      .mockImplementation(async (courseName) => {
        if (courseName === 'Engineering') return course;
        return null;
      });

    jest
      .spyOn(studentRepository, 'create')
      .mockImplementation(async (student) => {
        return new Student({
          ...student,
          id: `uuid-${student.name}`,
        });
      });

    const result = await service.execute(dtos);

    expect(result.created).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(result.created[0].name).toBe('John Doe');
    expect(result.errors[0].index).toBe(1);
    expect(result.errors[0].name).toBe('Jane Doe');
    expect(result.errors[0].error).toContain("'Unknown Course' not found");
  });

  it('should return empty arrays when no students are provided', async () => {
    const result = await service.execute([]);

    expect(result.created).toHaveLength(0);
    expect(result.errors).toHaveLength(0);
  });

  it('should handle repository errors gracefully', async () => {
    const dtos: CreateInterestedStudentDto[] = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        age: 18,
        courseName: 'Engineering',
      },
    ];

    const course = new Course({ id: 1n, name: 'Engineering' });

    jest.spyOn(findCourseByNameService, 'execute').mockResolvedValue(course);
    jest
      .spyOn(studentRepository, 'create')
      .mockRejectedValue(new Error('Database error'));

    const result = await service.execute(dtos);

    expect(result.created).toHaveLength(0);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].error).toBe('Database error');
  });
});
