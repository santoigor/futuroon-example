import { Test, TestingModule } from '@nestjs/testing';
import { UpdateSubmittedDocumentsService } from './update-submitted-documents.service';
import { ISubmittedDocumentsRepository } from '../ports/submitted-documents-repository.port';
import { SubmittedDocuments } from '../domain/submitted-documents.entity';
import { NotFoundException } from '@nestjs/common';

describe('UpdateSubmittedDocumentsService', () => {
  let service: UpdateSubmittedDocumentsService;
  let repo: ISubmittedDocumentsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateSubmittedDocumentsService,
        {
          provide: ISubmittedDocumentsRepository,
          useValue: { update: jest.fn(), findById: jest.fn() },
        },
      ],
    }).compile();
    service = module.get<UpdateSubmittedDocumentsService>(
      UpdateSubmittedDocumentsService,
    );
    repo = module.get<ISubmittedDocumentsRepository>(
      ISubmittedDocumentsRepository,
    );
  });

  it('should update submitted docs', async () => {
    const existing = new SubmittedDocuments({ id: 1n });
    jest.spyOn(repo, 'findById').mockResolvedValue(existing);
    jest
      .spyOn(repo, 'update')
      .mockResolvedValue(new SubmittedDocuments({ id: 1n, other: 'Updated' }));

    const result = await service.execute(1n, { other: 'Updated' });
    expect(result.other).toBe('Updated');
  });

  it('should throw if not found', async () => {
    jest.spyOn(repo, 'findById').mockResolvedValue(null);
    await expect(service.execute(1n, {})).rejects.toThrow(NotFoundException);
  });
});
