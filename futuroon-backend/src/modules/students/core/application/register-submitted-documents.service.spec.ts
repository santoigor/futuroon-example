import { Test, TestingModule } from '@nestjs/testing';
import { RegisterSubmittedDocumentsService } from './register-submitted-documents.service';
import { ISubmittedDocumentsRepository } from '../ports/submitted-documents-repository.port';
import { SubmittedDocuments } from '../domain/submitted-documents.entity';

describe('RegisterSubmittedDocumentsService', () => {
  let service: RegisterSubmittedDocumentsService;
  let repo: ISubmittedDocumentsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterSubmittedDocumentsService,
        {
          provide: ISubmittedDocumentsRepository,
          useValue: { create: jest.fn() },
        },
      ],
    }).compile();
    service = module.get<RegisterSubmittedDocumentsService>(
      RegisterSubmittedDocumentsService,
    );
    repo = module.get<ISubmittedDocumentsRepository>(
      ISubmittedDocumentsRepository,
    );
  });

  it('should create submitted docs', async () => {
    const dto = { identityCard: true };
    const expected = new SubmittedDocuments({ id: 1n, identityCard: true });
    jest.spyOn(repo, 'create').mockResolvedValue(expected);

    const result = await service.execute(dto);
    expect(result).toEqual(expected);
    expect(repo.create).toHaveBeenCalled();
  });
});
