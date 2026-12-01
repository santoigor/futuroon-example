import { Test, TestingModule } from '@nestjs/testing';
import { FindCourseByNameService } from './find-course-by-name.service';
import { ICourseRepository } from '../ports/course-repository.port';
import { Course } from '../domain/course.entity';

describe('FindCourseByNameService', () => {
  let service: FindCourseByNameService;
  let repository: ICourseRepository;

  const mockRepository = {
    findByName: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindCourseByNameService,
        {
          provide: 'ICourseRepository', // Using string token as per the service definition
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<FindCourseByNameService>(FindCourseByNameService);
    repository = module.get<ICourseRepository>('ICourseRepository');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return a course if found', async () => {
    const mockCourse = new Course({
      id: BigInt(1),
      name: 'Test Course',
      description: 'Test Description',
    });
    mockRepository.findByName.mockResolvedValue(mockCourse);

    const result = await service.execute('Test Course');

    expect(repository.findByName).toHaveBeenCalledWith('Test Course');
    expect(result).toBe(mockCourse);
  });

  it('should return null if not found', async () => {
    mockRepository.findByName.mockResolvedValue(null);

    const result = await service.execute('Unknown Course');

    expect(repository.findByName).toHaveBeenCalledWith('Unknown Course');
    expect(result).toBeNull();
  });
});
