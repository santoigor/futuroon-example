import { Test, TestingModule } from '@nestjs/testing';
import { RegisterContactService } from './register-contact.service';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';

describe('RegisterContactService', () => {
  let service: RegisterContactService;
  let repo: IContactRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterContactService,
        { provide: IContactRepository, useValue: { create: jest.fn() } },
      ],
    }).compile();
    service = module.get<RegisterContactService>(RegisterContactService);
    repo = module.get<IContactRepository>(IContactRepository);
  });

  it('should create contact', async () => {
    const dto = { name: 'Mom' };
    jest
      .spyOn(repo, 'create')
      .mockResolvedValue(new Contact({ id: 1n, name: 'Mom' }));

    const result = await service.execute(dto);
    expect(result.id).toBe(1n);
    expect(result.name).toBe('Mom');
  });
});
