import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UpsertEnrollStudentService } from './upsert-enroll-student.service';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { FindCourseByNameService } from '@/modules/academic/core/application/find-course-by-name.service';

// upsert-enroll-student.service.spec.ts

describe('UpsertEnrollStudentService', () => {
  let service: UpsertEnrollStudentService;
  let repository: jest.Mocked<IStudentRepository>;
  let findCourseByNameService: { execute: jest.Mock };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpsertEnrollStudentService,
        {
          provide: IStudentRepository,
          useValue: {
            // MUDANÇA: Substitua findByEmail por findByCpf
            findByCpf: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: FindCourseByNameService,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(UpsertEnrollStudentService);
    repository = module.get(IStudentRepository);
    findCourseByNameService = module.get(FindCourseByNameService);

    jest.clearAllMocks();
  });

  it('should create a new student when not found', async () => {
    findCourseByNameService.execute.mockResolvedValue({ id: 10n, name: 'X' });
    // MUDANÇA: Mockar findByCpf
    repository.findByCpf.mockResolvedValue(null);
    repository.create.mockImplementation(async (s) => s);

    const result = await service.execute({
      name: 'Joao',
      socialName: 'Joao',
      email: 'joao@exemplo.com',
      phone: '999',
      cpf: '123.456.789-00', // Adicionado CPF
      courseName: 'X',
      educationalLevelId: 1,
      allergies: 'Nuts',
    });

    expect(repository.create).toHaveBeenCalled();
    expect(result.status).toBe(StudentStatus.MATRICULADO);
    expect(result.courseOfInterestId).toBe(10n);
  });

  it('should update an existing student when found', async () => {
    findCourseByNameService.execute.mockResolvedValue({ id: 11n, name: 'Y' });
    // MUDANÇA: Mockar findByCpf
    repository.findByCpf.mockResolvedValue(
      new Student({
        id: 'student-id',
        name: 'Old',
        email: 'old@exemplo.com',
        status: StudentStatus.INTERESSADO,
      }),
    );
    repository.update.mockImplementation(async (s) => s);

    const result = await service.execute({
      name: 'Novo',
      socialName: 'Novo',
      email: 'novo@exemplo.com',
      phone: '111',
      cpf: '123.456.789-00', // Adicionado CPF
      courseName: 'Y',
      educationalLevelId: 2,
    });

    expect(repository.update).toHaveBeenCalled();
    expect(result.status).toBe(StudentStatus.MATRICULADO);
    expect(result.email).toBe('novo@exemplo.com');
  });

  // O teste de erro não precisa de mudança, mas certifique-se de passar o CPF no input
  it('should throw when course is not found', async () => {
    findCourseByNameService.execute.mockResolvedValue(null);

    await expect(
      service.execute({
        name: 'Joao',
        email: 'joao@exemplo.com',
        phone: '999',
        cpf: '123.456.789-00', // Adicionado CPF
        courseName: 'X',
        educationalLevelId: 1,
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
