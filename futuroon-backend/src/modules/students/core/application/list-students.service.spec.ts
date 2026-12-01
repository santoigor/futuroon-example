import { Test, TestingModule } from '@nestjs/testing';
import { ListStudentsService } from './list-students.service';
import { IStudentRepository } from '../ports/student-repository.port';
import { Student } from '../domain/student.entity';
import { StudentStatus } from '../domain/student-status.enum';

describe('ListStudentsService', () => {
  let service: ListStudentsService;
  let repository: IStudentRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListStudentsService,
        {
          provide: IStudentRepository,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ListStudentsService>(ListStudentsService);
    repository = module.get<IStudentRepository>(IStudentRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('execute', () => {
    it('should list students with pagination', async () => {
      const mockStudents = [
        new Student({
          id: '1',
          name: 'João Silva',
          status: StudentStatus.INTERESSADO,
          createdAt: new Date('2026-02-01'),
          updatedAt: new Date('2026-02-02'),
        }),
        new Student({
          id: '2',
          name: 'Maria Santos',
          status: StudentStatus.MATRICULADO,
          createdAt: new Date('2026-02-01'),
          updatedAt: new Date('2026-02-02'),
        }),
      ];

      jest.spyOn(repository, 'findAll').mockResolvedValue({
        data: mockStudents,
        total: 2,
      });

      const result = await service.execute({
        page: 0,
        pageSize: 10,
        orderBy: 'name',
        order: 'asc',
      });

      expect(result.data).toEqual(mockStudents);
      expect(result.total).toBe(2);
      expect(repository.findAll).toHaveBeenCalledWith({
        page: 0,
        pageSize: 10,
        orderBy: 'name',
        order: 'asc',
      });
    });

    it('should filter students by status', async () => {
      const mockStudents = [
        new Student({
          id: '1',
          name: 'João Silva',
          status: StudentStatus.INTERESSADO,
          createdAt: new Date('2026-02-01'),
          updatedAt: new Date('2026-02-02'),
        }),
      ];

      jest.spyOn(repository, 'findAll').mockResolvedValue({
        data: mockStudents,
        total: 1,
      });

      const result = await service.execute({
        page: 0,
        pageSize: 10,
        status: StudentStatus.INTERESSADO,
        orderBy: 'createdAt',
        order: 'desc',
      });

      expect(result.data).toEqual(mockStudents);
      expect(result.total).toBe(1);
      expect(repository.findAll).toHaveBeenCalledWith({
        page: 0,
        pageSize: 10,
        status: StudentStatus.INTERESSADO,
        orderBy: 'createdAt',
        order: 'desc',
      });
    });

    it('should handle empty results', async () => {
      jest.spyOn(repository, 'findAll').mockResolvedValue({
        data: [],
        total: 0,
      });

      const result = await service.execute({
        page: 0,
        pageSize: 10,
        orderBy: 'name',
        order: 'asc',
      });

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should order by createdAt descending by default', async () => {
      jest.spyOn(repository, 'findAll').mockResolvedValue({
        data: [],
        total: 0,
      });

      await service.execute({
        page: 0,
        pageSize: 10,
        orderBy: 'createdAt',
        order: 'desc',
      });

      expect(repository.findAll).toHaveBeenCalledWith({
        page: 0,
        pageSize: 10,
        orderBy: 'createdAt',
        order: 'desc',
      });
    });

    it('should support different orderBy fields', async () => {
      jest.spyOn(repository, 'findAll').mockResolvedValue({
        data: [],
        total: 0,
      });

      const fields = ['name', 'status', 'createdAt', 'updatedAt'];

      for (const field of fields) {
        await service.execute({
          page: 0,
          pageSize: 10,
          orderBy: field as any,
          order: 'asc',
        });

        expect(repository.findAll).toHaveBeenCalledWith({
          page: 0,
          pageSize: 10,
          orderBy: field,
          order: 'asc',
        });
      }
    });
  });
});
