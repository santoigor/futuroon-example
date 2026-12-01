import { Test, TestingModule } from '@nestjs/testing';
import { SyncStudentContactsService } from './sync-student-contacts.service';
import { ListStudentContactsService } from './list-student-contacts.service';
import { RegisterContactService } from './register-contact.service';
import { UpdateContactService } from './update-contact.service';
import { DeleteContactService } from './delete-contact.service';
import { Contact } from '../domain/contact.entity';
import { StudentEnrollmentContactCommand } from './commands/student-enrollment.command';

describe('SyncStudentContactsService', () => {
  let service: SyncStudentContactsService;
  let listContacts: ListStudentContactsService;
  let registerContact: RegisterContactService;
  let updateContact: UpdateContactService;
  let deleteContact: DeleteContactService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SyncStudentContactsService,
        {
          provide: ListStudentContactsService,
          useValue: { execute: jest.fn() },
        },
        {
          provide: RegisterContactService,
          useValue: { execute: jest.fn() },
        },
        {
          provide: UpdateContactService,
          useValue: { execute: jest.fn() },
        },
        {
          provide: DeleteContactService,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<SyncStudentContactsService>(
      SyncStudentContactsService,
    );
    listContacts = module.get<ListStudentContactsService>(
      ListStudentContactsService,
    );
    registerContact = module.get<RegisterContactService>(
      RegisterContactService,
    );
    updateContact = module.get<UpdateContactService>(UpdateContactService);
    deleteContact = module.get<DeleteContactService>(DeleteContactService);
  });

  it('should sync contacts (add, update, delete)', async () => {
    const existing = [new Contact({ id: 10n }), new Contact({ id: 20n })];
    jest.spyOn(listContacts, 'execute').mockResolvedValue(existing);

    const dtos = [
      { id: '10', name: 'Updated' } as StudentEnrollmentContactCommand, // Update
      { name: 'New' } as StudentEnrollmentContactCommand, // Create
    ];

    jest
      .spyOn(updateContact, 'execute')
      .mockResolvedValue(new Contact({ id: 10n }));
    jest
      .spyOn(registerContact, 'execute')
      .mockResolvedValue(new Contact({ id: 30n }));

    const result = await service.execute('student-1', dtos);

    // Verify Delete (id 20 was removed)
    expect(deleteContact.execute).toHaveBeenCalledWith(20n);

    // Verify Update (id 10)
    expect(updateContact.execute).toHaveBeenCalledWith(10n, {
      name: dtos[0].name,
      relationship: dtos[0].relationship,
      phone: dtos[0].phone,
      type: dtos[0].type,
    });

    // Verify Create
    expect(registerContact.execute).toHaveBeenCalledWith({
      name: dtos[1].name,
      relationship: dtos[1].relationship,
      phone: dtos[1].phone,
      type: dtos[1].type,
    });

    expect(result).toEqual([10n, 30n]);
  });
});
