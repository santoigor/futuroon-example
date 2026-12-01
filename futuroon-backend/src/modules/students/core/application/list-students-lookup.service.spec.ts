import { Test, TestingModule } from '@nestjs/testing';
import { ListStudentsLookupService } from './list-students-lookup.service';
import { IStudentRepository } from '../ports/student-repository.port';

describe('ListStudentsLookupService', () => {
  let service: ListStudentsLookupService;
  let repository: IStudentRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListStudentsLookupService,
        {
          provide: IStudentRepository,
          useValue: {
            findAllLookup: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ListStudentsLookupService>(ListStudentsLookupService);
    repository = module.get<IStudentRepository>(IStudentRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return students lookup list', async () => {
    const mockLookup = [
      { id: 'student-1', name: 'Ana Souza' },
      { id: 'student-2', name: 'Bruno Lima' },
    ];

    jest.spyOn(repository, 'findAllLookup').mockResolvedValue(mockLookup);

    const result = await service.execute();

    expect(result).toEqual(mockLookup);
    expect(repository.findAllLookup).toHaveBeenCalledTimes(1);
  });
});
