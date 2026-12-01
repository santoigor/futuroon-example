import { Test, TestingModule } from '@nestjs/testing';
import { DeleteContactService } from './delete-contact.service';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';
import { NotFoundException } from '@nestjs/common';

describe('DeleteContactService', () => {
  let service: DeleteContactService;
  let repo: IContactRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteContactService,
        {
          provide: IContactRepository,
          useValue: { delete: jest.fn(), findById: jest.fn() },
        },
      ],
    }).compile();
    service = module.get<DeleteContactService>(DeleteContactService);
    repo = module.get<IContactRepository>(IContactRepository);
  });

  it('should delete contact', async () => {
    jest.spyOn(repo, 'findById').mockResolvedValue(new Contact({ id: 1n }));

    await service.execute(1n);
    expect(repo.delete).toHaveBeenCalledWith(1n);
  });

  it('should throw if not found', async () => {
    jest.spyOn(repo, 'findById').mockResolvedValue(null);
    await expect(service.execute(1n)).rejects.toThrow(NotFoundException);
  });
});
