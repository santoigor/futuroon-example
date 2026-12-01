import { Test, TestingModule } from '@nestjs/testing';
import { GetStudentService } from './get-student.service';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { NotFoundException } from '@nestjs/common';

describe('GetStudentService', () => {
  let service: GetStudentService;
  let studentRepository: IStudentRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetStudentService,
        {
          provide: IStudentRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<GetStudentService>(GetStudentService);
    studentRepository = module.get<IStudentRepository>(IStudentRepository);
  });

  it('should return a student if found', async () => {
    const student = new Student({
      id: 'uuid',
      status: StudentStatus.MATRICULADO,
    });
    jest.spyOn(studentRepository, 'findById').mockResolvedValue(student);

    const result = await service.execute('uuid');

    expect(result).toEqual(student);
    expect(studentRepository.findById).toHaveBeenCalledWith('uuid');
  });

  it('should throw NotFoundException if student not found', async () => {
    jest.spyOn(studentRepository, 'findById').mockResolvedValue(null);

    await expect(service.execute('uuid')).rejects.toThrow(NotFoundException);
  });
});
