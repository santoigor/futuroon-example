import { Test, TestingModule } from '@nestjs/testing';
import { ListStudentContactsService } from './list-student-contacts.service';
import { IContactRepository } from '../ports/contact-repository.port';
import { Contact } from '../domain/contact.entity';

describe('ListStudentContactsService', () => {
  let service: ListStudentContactsService;
  let repo: IContactRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListStudentContactsService,
        {
          provide: IContactRepository,
          useValue: { findByStudentId: jest.fn() },
        },
      ],
    }).compile();
    service = module.get<ListStudentContactsService>(
      ListStudentContactsService,
    );
    repo = module.get<IContactRepository>(IContactRepository);
  });

  it('should list contacts', async () => {
    const contacts = [new Contact({ id: 1n })];
    jest.spyOn(repo, 'findByStudentId').mockResolvedValue(contacts);

    const result = await service.execute('student-1');
    expect(result).toEqual(contacts);
  });
});
