import { Test, TestingModule } from '@nestjs/testing';
import { UpdateContactService } from './update-contact.service';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';
import { NotFoundException } from '@nestjs/common';

describe('UpdateContactService', () => {
  let service: UpdateContactService;
  let repo: IContactRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateContactService,
        {
          provide: IContactRepository,
          useValue: { update: jest.fn(), findById: jest.fn() },
        },
      ],
    }).compile();
    service = module.get<UpdateContactService>(UpdateContactService);
    repo = module.get<IContactRepository>(IContactRepository);
  });

  it('should update contact', async () => {
    jest.spyOn(repo, 'findById').mockResolvedValue(new Contact({ id: 1n }));
    jest
      .spyOn(repo, 'update')
      .mockResolvedValue(new Contact({ id: 1n, name: 'Changed' }));

    const result = await service.execute(1n, { name: 'Changed' });
    expect(result.name).toBe('Changed');
  });

  it('should throw if not found', async () => {
    jest.spyOn(repo, 'findById').mockResolvedValue(null);
    await expect(service.execute(1n, {})).rejects.toThrow(NotFoundException);
  });
});
