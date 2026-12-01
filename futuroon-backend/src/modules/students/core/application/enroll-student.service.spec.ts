import { Test, TestingModule } from '@nestjs/testing';
import { EnrollStudentService } from './enroll-student.service';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';
import { NotFoundException } from '@nestjs/common';

describe('EnrollStudentService', () => {
  let service: EnrollStudentService;
  let repository: IStudentRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnrollStudentService,
        {
          provide: IStudentRepository,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<EnrollStudentService>(EnrollStudentService);
    repository = module.get<IStudentRepository>(IStudentRepository);
  });

  it('should enroll a student', async () => {
    const student = new Student({
      id: 'uuid',
      status: StudentStatus.INTERESSADO,
    });
    jest.spyOn(repository, 'findById').mockResolvedValue(student);
    jest.spyOn(repository, 'update').mockImplementation(async (s) => s);

    const result = await service.execute(
      'uuid',
      'pi-uuid',
      50n,
      [60n],
      1,
      'Nuts',
    );

    expect(repository.findById).toHaveBeenCalledWith('uuid');
    expect(repository.update).toHaveBeenCalled();

    expect(result.status).toBe(StudentStatus.MATRICULADO);
    expect(result.personalInformationId).toBe('pi-uuid');
    expect(result.submittedDocumentsId).toBe(50n);
    expect(result.educationalLevelId).toBe(1);
    expect(result.contacts).toHaveLength(1);
    expect(result.contacts![0].id).toBe(60n);
  });
});
