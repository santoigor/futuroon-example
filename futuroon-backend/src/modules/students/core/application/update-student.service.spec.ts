import { Test, TestingModule } from '@nestjs/testing';
import { UpdateStudentService } from './update-student.service';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { NotFoundException } from '@nestjs/common';

describe('UpdateStudentService', () => {
  let service: UpdateStudentService;
  let studentRepository: IStudentRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateStudentService,
        {
          provide: IStudentRepository,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UpdateStudentService>(UpdateStudentService);
    studentRepository = module.get<IStudentRepository>(IStudentRepository);
  });

  it('should update student fields', async () => {
    const existingStudent = new Student({
      id: 'uuid',
      name: 'Old',
      status: StudentStatus.MATRICULADO,
    });
    jest
      .spyOn(studentRepository, 'findById')
      .mockResolvedValue(existingStudent);
    jest.spyOn(studentRepository, 'update').mockImplementation(async (s) => s);

    const command = {
      name: 'New',
      email: 'new@example.com',
      contactIds: [10n, 20n],
    };

    const result = await service.execute('uuid', command);

    expect(result.name).toBe('New');
    expect(result.contacts).toHaveLength(2);
    expect(studentRepository.update).toHaveBeenCalled();
  });

  it('should throw NotFoundException if student does not exist', async () => {
    jest.spyOn(studentRepository, 'findById').mockResolvedValue(null);
    await expect(service.execute('uuid', {})).rejects.toThrow(
      NotFoundException,
    );
  });
});
