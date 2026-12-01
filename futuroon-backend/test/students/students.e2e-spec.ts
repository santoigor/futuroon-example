import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { StudentsModule } from '../../src/modules/students/infra/students.module';
import { IStudentRepository } from '../../src/modules/students/core/ports/student-repository.port';
import { IAddressRepository } from '../../src/modules/users/core/ports/address-repository.port';
import { IPersonalInformationRepository } from '../../src/modules/users/core/ports/personal-information-repository.port';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { PrismaService } from '../../src/shared/infra/database/prisma.service';
import { StudentStatus } from '../../src/modules/students/core/domain/student-status.enum';
import { IUserRepository } from '../../src/modules/users/core/ports/user-repository.port';
import { ISubmittedDocumentsRepository } from '../../src/modules/students/core/ports/submitted-documents-repository.port';
import { IContactRepository } from '../../src/modules/students/core/ports/contact-repository.port';
import { JwtAuthGuard } from '../../src/shared/api/guards/jwt-auth.guard';

describe('Students (E2E)', () => {
  let app: INestApplication;

  const studentRepo = {
    create: jest.fn(),
    update: jest.fn(),
    findById: jest.fn(),
    findByCpf: jest.fn(),
    findAllLookup: jest.fn(),
    findAll: jest.fn(),
  };

  const addressRepo = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
  };

  const personalInfoRepo = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
  };

  const courseRepo = {
    findByName: jest.fn(),
  };

  const userRepo = {
    findById: jest.fn(),
  };

  const submittedDocsRepo = {
    create: jest.fn(),
    update: jest.fn(),
  };

  const contactRepo = {
    create: jest.fn(),
    update: jest.fn(),
    findByStudentId: jest.fn(),
    listByStudentId: jest.fn(),
    delete: jest.fn(),
  };

  const transactionManager = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [StudentsModule],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .overrideProvider(PrismaService)
      .useValue({})
      .overrideProvider(IStudentRepository)
      .useValue(studentRepo)
      .overrideProvider(IAddressRepository)
      .useValue(addressRepo)
      .overrideProvider(IPersonalInformationRepository)
      .useValue(personalInfoRepo)
      .overrideProvider(ITransactionManager)
      .useValue(transactionManager)
      .overrideProvider('ICourseRepository') // Mocking Course Repo used by FindCourseByNameService
      .useValue(courseRepo)
      .overrideProvider(IUserRepository)
      .useValue(userRepo)
      .overrideProvider(ISubmittedDocumentsRepository)
      .useValue(submittedDocsRepo)
      .overrideProvider(IContactRepository)
      .useValue(contactRepo)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    contactRepo.findByStudentId.mockResolvedValue([]);
  });

  it('POST /students/interested -> create interested student', async () => {
    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      age: 18,
      courseName: 'Engineering',
    };

    const course = { id: 100n, name: 'Engineering' };
    const createdStudent = {
      id: 'student-uuid',
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      courseOfInterestId: 100n,
      status: StudentStatus.INTERESSADO,
    };

    studentRepo.create.mockImplementation(() =>
      Promise.resolve(createdStudent),
    );
    courseRepo.findByName.mockResolvedValue(course);

    await request(app.getHttpServer())
      .post('/students/interested')
      .send(dto)
      .expect(201);

    expect(courseRepo.findByName).toHaveBeenCalledWith('Engineering');
    expect(studentRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'John Doe',
        status: StudentStatus.INTERESSADO,
      }),
    );
  });

  it('POST /students/interested/batch -> create multiple interested students', async () => {
    const dto = {
      students: [
        {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '1234567890',
          age: 18,
          courseName: 'Engineering',
        },
        {
          name: 'Jane Doe',
          email: 'jane@example.com',
          phone: '0987654321',
          age: 21,
          courseName: 'Engineering',
        },
      ],
    };

    const course = { id: 100n, name: 'Engineering' };

    const createdStudents = dto.students.map((s, idx) => ({
      id: `student-uuid-${idx}`,
      name: s.name,
      email: s.email,
      phone: s.phone,
      courseOfInterestId: 100n,
      status: StudentStatus.INTERESSADO,
    }));

    courseRepo.findByName.mockResolvedValue(course);
    studentRepo.create
      .mockResolvedValueOnce(createdStudents[0])
      .mockResolvedValueOnce(createdStudents[1]);

    const res = await request(app.getHttpServer())
      .post('/students/interested/batch')
      .send(dto)
      .expect(201);

    expect(courseRepo.findByName).toHaveBeenCalledWith('Engineering');
    expect(studentRepo.create).toHaveBeenCalledTimes(2);

    const body = res.body;
    expect(body.created).toHaveLength(2);
    expect(body.errors).toHaveLength(0);
    expect(body.created[0].name).toBe('John Doe');
    expect(body.created[1].name).toBe('Jane Doe');
  });

  it('POST /students/interested/batch -> handles partial failures', async () => {
    const dto = {
      students: [
        {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '1234567890',
          age: 18,
          courseName: 'Engineering',
        },
        {
          name: 'Jane Doe',
          email: 'jane@example.com',
          phone: '0987654321',
          age: 21,
          courseName: 'Unknown Course',
        },
      ],
    };

    const course = { id: 100n, name: 'Engineering' };

    const createdStudent = {
      id: 'student-uuid-0',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '1234567890',
      courseOfInterestId: 100n,
      status: StudentStatus.INTERESSADO,
    };

    courseRepo.findByName.mockImplementation((name: string) => {
      if (name === 'Engineering') return Promise.resolve(course);
      return Promise.resolve(null);
    });
    studentRepo.create.mockResolvedValue(createdStudent);

    const res = await request(app.getHttpServer())
      .post('/students/interested/batch')
      .send(dto)
      .expect(201);

    const body = res.body;
    expect(body.created).toHaveLength(1);
    expect(body.errors).toHaveLength(1);
    expect(body.created[0].name).toBe('John Doe');
    expect(body.errors[0].index).toBe(1);
    expect(body.errors[0].name).toBe('Jane Doe');
    expect(body.errors[0].error).toContain('Unknown Course');
  });

  it('POST /students/enroll -> enroll student', async () => {
    const studentId = 'student-uuid';
    const dto = {
      name: 'John Doe',
      socialName: 'John Social',
      email: 'john@example.com',
      phone: '1234567890',
      courseName: 'Engineering',
      allergies: 'None',
      educationalLevelId: 1,
      personalInformation: {
        cpf: '123.456.789-00',
        birthDate: '2000-01-01',
        address: {
          zipCode: '12345',
          street: 'St',
          number: '1',
          neighborhood: 'Nb',
          city: 'City',
          state: 'St',
        },
      },
      submittedDocuments: {
        identityCard: true,
        proofOfResidence: true,
        proofOfSchooling: true,
      },
      contacts: [
        {
          name: 'Mom',
          relationship: 'Mother',
          phone: '999999999',
        },
      ],
    };

    const student = { id: studentId, status: StudentStatus.INTERESSADO };
    const course = { id: 100n, name: 'Engineering' };
    const address = { id: 'addr-uuid', ...dto.personalInformation.address };
    const personalInfo = {
      id: 'info-uuid',
      ...dto.personalInformation,
      addressId: address.id,
    };
    const enrolledStudent = {
      ...student,
      name: dto.name,
      socialName: dto.socialName,
      email: dto.email,
      phone: dto.phone,
      courseOfInterestId: 100n,
      status: StudentStatus.MATRICULADO,
      personalInformationId: personalInfo.id,
      allergies: dto.allergies,
      educationalLevelId: dto.educationalLevelId,
      submittedDocuments: { id: 50n, ...dto.submittedDocuments },
      contacts: [{ id: 60n, ...dto.contacts[0] }],
    };

    courseRepo.findByName.mockResolvedValue(course);
    studentRepo.findByCpf.mockResolvedValue(null);
    studentRepo.create.mockResolvedValue({
      ...student,
      name: dto.name,
      socialName: dto.socialName,
      email: dto.email,
      phone: dto.phone,
      courseOfInterestId: 100n,
      educationalLevelId: dto.educationalLevelId,
      status: StudentStatus.MATRICULADO,
    });
    studentRepo.findById.mockResolvedValue(student);
    addressRepo.create.mockResolvedValue(address);
    personalInfoRepo.create.mockResolvedValue(personalInfo);
    submittedDocsRepo.create.mockResolvedValue({
      id: 50n,
      ...dto.submittedDocuments,
    });
    contactRepo.create.mockResolvedValue({ id: 60n, ...dto.contacts[0] });
    studentRepo.update.mockResolvedValue(enrolledStudent);

    // Mock List if needed (not needed for enroll?)

    const res = await request(app.getHttpServer());
    personalInfoRepo.create.mockResolvedValue(personalInfo);
    studentRepo.update.mockResolvedValue(enrolledStudent);

    await request(app.getHttpServer())
      .post('/students/enroll')
      .send(dto)
      .expect(200);

    expect(transactionManager.run).toHaveBeenCalled();
    expect(courseRepo.findByName).toHaveBeenCalledWith('Engineering');
    expect(addressRepo.create).toHaveBeenCalled();
    expect(personalInfoRepo.create).toHaveBeenCalled();
    expect(studentRepo.update).toHaveBeenCalled();
  });

  it('GET /students/lookup -> list students lookup', async () => {
    studentRepo.findAllLookup.mockResolvedValue([
      { id: 'student-1', name: 'Ana Souza' },
      { id: 'student-2', name: 'Bruno Lima' },
    ]);

    const res = await request(app.getHttpServer())
      .get('/students/lookup')
      .expect(200);

    expect(studentRepo.findAllLookup).toHaveBeenCalledTimes(1);
    expect(res.body).toEqual([
      { id: 'student-1', name: 'Ana Souza' },
      { id: 'student-2', name: 'Bruno Lima' },
    ]);
  });

  it('GET /students?search -> forwards search to repository', async () => {
    studentRepo.findAll.mockResolvedValue({ data: [], total: 0 });

    await request(app.getHttpServer())
      .get('/students')
      .query({ search: '  123.456.789-00  ' })
      .expect(200);

    expect(studentRepo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ search: '123.456.789-00' }),
    );
  });

  it('GET /students -> omits search when it is blank', async () => {
    studentRepo.findAll.mockResolvedValue({ data: [], total: 0 });

    await request(app.getHttpServer())
      .get('/students')
      .query({ search: '   ' })
      .expect(200);

    expect(studentRepo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ search: undefined }),
    );
  });

  it('POST /students/enroll/batch -> enroll multiple students', async () => {
    const dto = {
      students: [
        {
          name: 'John Doe',
          socialName: 'John Social',
          email: 'john@example.com',
          phone: '1234567890',
          courseName: 'Engineering',
          allergies: 'None',
          educationalLevelId: 1,
          personalInformation: {
            cpf: '123.456.789-00',
            birthDate: '2000-01-01',
            address: {
              zipCode: '12345',
              street: 'St',
              number: '1',
              neighborhood: 'Nb',
              city: 'City',
              state: 'St',
            },
          },
          submittedDocuments: {
            identityCard: true,
            proofOfResidence: true,
            proofOfSchooling: true,
          },
        },
      ],
    };

    courseRepo.findByName.mockResolvedValue({ id: 100n, name: 'Engineering' });
    studentRepo.findByCpf.mockResolvedValue(null);
    studentRepo.create.mockResolvedValue({
      id: 'student-uuid',
      name: 'John Doe',
      socialName: 'John Social',
      email: 'john@example.com',
      phone: '1234567890',
      courseOfInterestId: 100n,
      educationalLevelId: 1,
      status: StudentStatus.MATRICULADO,
    });
    studentRepo.findById.mockResolvedValue({ id: 'student-uuid' });
    addressRepo.create.mockResolvedValue({ id: 'addr-uuid' });
    personalInfoRepo.create.mockResolvedValue({ id: 'info-uuid' });
    submittedDocsRepo.create.mockResolvedValue({
      id: 50n,
      identityCard: true,
      proofOfResidence: true,
      proofOfSchooling: true,
    });
    studentRepo.update.mockResolvedValue({ id: 'student-uuid' });

    const res = await request(app.getHttpServer())
      .post('/students/enroll/batch')
      .send(dto)
      .expect(201);

    expect(res.body.created).toHaveLength(1);
    expect(res.body.errors).toBeUndefined();
  });

  it('GET /students/:id -> get student details', async () => {
    const studentId = 'student-uuid';
    const student = {
      id: studentId,
      name: 'John',
      socialName: 'John Social',
      status: StudentStatus.MATRICULADO,
      personalInformation: {
        id: 'pi-1',
        birthDate: null,
        ethnicityId: null,
        genderIdentityId: null,
        sexualOrientationId: null,
      },
    };

    studentRepo.findById.mockResolvedValue(student);

    const res = await request(app.getHttpServer())
      .get(`/students/${studentId}`)
      .expect(200);

    expect(res.body).toEqual(student);
    expect(studentRepo.findById).toHaveBeenCalledWith(studentId);
  });

  it('GET /students -> list students paginated', async () => {
    const students = [
      {
        id: 'student-uuid-1',
        name: 'John Doe',
        socialName: 'John Social',
        status: StudentStatus.INTERESSADO,
        educationalLevel: { id: 1, level: 'Médio Completo' },
        createdAt: new Date('2026-02-01'),
        updatedAt: new Date('2026-02-02'),
      },
      {
        id: 'student-uuid-2',
        name: 'Jane Smith',
        socialName: 'Jane Social',
        status: StudentStatus.MATRICULADO,
        educationalLevel: { id: 2, level: 'Superior Completo' },
        createdAt: new Date('2026-02-01'),
        updatedAt: new Date('2026-02-02'),
      },
    ];

    studentRepo.findAll.mockResolvedValue({
      data: students,
      total: 2,
    });

    const res = await request(app.getHttpServer())
      .get('/students')
      .query({ page: 0, pageSize: 10 })
      .expect(200);

    expect(res.body).toEqual({
      data: expect.arrayContaining([
        expect.objectContaining({
          id: 'student-uuid-1',
          name: 'John Doe',
          socialName: 'John Social',
          status: StudentStatus.INTERESSADO,
          educationalLevel: {
            id: 1,
            level: 'Médio Completo',
          },
        }),
        expect.objectContaining({
          id: 'student-uuid-2',
          name: 'Jane Smith',
          socialName: 'Jane Social',
          status: StudentStatus.MATRICULADO,
          educationalLevel: {
            id: 2,
            level: 'Superior Completo',
          },
        }),
      ]),
      page: 0,
      pageSize: 10,
      total: 2,
      totalPages: 1,
    });

    expect(studentRepo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        page: expect.any(Number),
        pageSize: expect.any(Number),
        status: undefined,
        orderBy: 'createdAt',
        order: 'desc',
      }),
    );
  });

  it('GET /students -> list students with status filter', async () => {
    const students = [
      {
        id: 'student-uuid-1',
        name: 'John Doe',
        socialName: 'John Social',
        status: StudentStatus.INTERESSADO,
        educationalLevel: { id: 1, level: 'Médio Completo' },
        createdAt: new Date('2026-02-01'),
        updatedAt: new Date('2026-02-02'),
      },
    ];

    studentRepo.findAll.mockResolvedValue({
      data: students,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/students')
      .query({ page: 0, pageSize: 10, status: StudentStatus.INTERESSADO })
      .expect(200);

    expect(res.body.total).toBe(1);
    expect(res.body.data).toHaveLength(1);
    expect(studentRepo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        page: expect.any(Number),
        pageSize: expect.any(Number),
        status: StudentStatus.INTERESSADO,
        orderBy: 'createdAt',
        order: 'desc',
      }),
    );
  });

  it('GET /students -> list students with custom ordering', async () => {
    const students = [
      {
        id: 'student-uuid-1',
        name: 'John Doe',
        socialName: 'John Social',
        status: StudentStatus.INTERESSADO,
        educationalLevel: { id: 1, level: 'Médio Completo' },
        createdAt: new Date('2026-02-01'),
        updatedAt: new Date('2026-02-02'),
      },
    ];

    studentRepo.findAll.mockResolvedValue({
      data: students,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/students')
      .query({ page: 0, pageSize: 10, orderBy: 'name', order: 'asc' })
      .expect(200);

    expect(res.body.totalPages).toBe(1);
    expect(studentRepo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        page: expect.any(Number),
        pageSize: expect.any(Number),
        status: undefined,
        orderBy: 'name',
        order: 'asc',
      }),
    );
  });

  it('GET /students -> list students with pagination', async () => {
    const students = Array.from({ length: 10 }, (_, i) => ({
      id: `student-uuid-${i}`,
      name: `Student ${i}`,
      socialName: `Student Social ${i}`,
      status: StudentStatus.INTERESSADO,
      educationalLevel: { id: 1, level: 'Médio Completo' },
      createdAt: new Date('2026-02-01'),
      updatedAt: new Date('2026-02-02'),
    }));

    studentRepo.findAll.mockResolvedValue({
      data: students,
      total: 25,
    });

    const res = await request(app.getHttpServer())
      .get('/students')
      .query({ page: 1, pageSize: 10 })
      .expect(200);

    expect(res.body.page).toBe(1);
    expect(res.body.pageSize).toBe(10);
    expect(res.body.total).toBe(25);
    expect(res.body.totalPages).toBe(3);
    expect(res.body.data).toHaveLength(10);
    expect(studentRepo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        page: expect.any(Number),
        pageSize: expect.any(Number),
        status: undefined,
        orderBy: 'createdAt',
        order: 'desc',
      }),
    );
  });

  it('GET /students -> return empty list when no students found', async () => {
    studentRepo.findAll.mockResolvedValue({
      data: [],
      total: 0,
    });

    const res = await request(app.getHttpServer())
      .get('/students')
      .query({ page: 0, pageSize: 10 })
      .expect(200);

    expect(res.body.data).toEqual([]);
    expect(res.body.total).toBe(0);
    expect(res.body.totalPages).toBe(0);
  });

  it('PUT /students/:id -> update student', async () => {
    const studentId = 'student-uuid';
    const student = {
      id: studentId,
      name: 'John',
      status: StudentStatus.MATRICULADO,
      personalInformationId: 'pi-1',
      personalInformation: {
        id: 'pi-1',
        addressId: 'addr-1',
        address: { id: 'addr-1' },
      },
    };

    studentRepo.findById.mockResolvedValue(student);
    personalInfoRepo.findById.mockResolvedValue(student.personalInformation);
    addressRepo.findById.mockResolvedValue(student.personalInformation.address);

    addressRepo.update.mockResolvedValue(student.personalInformation.address);
    personalInfoRepo.update.mockResolvedValue(student.personalInformation);
    studentRepo.update.mockImplementation((s: any) => Promise.resolve(s));

    const dto = {
      name: 'John Updated',
      socialName: 'John Social Updated',
      personalInformation: {
        address: { street: 'New St' },
      },
    };

    await request(app.getHttpServer())
      .put(`/students/${studentId}`)
      .send(dto)
      .expect(200);

    expect(transactionManager.run).toHaveBeenCalled();
    expect(studentRepo.update).toHaveBeenCalled();
    expect(addressRepo.update).toHaveBeenCalled();
    expect(personalInfoRepo.update).toHaveBeenCalled();
  });
});
