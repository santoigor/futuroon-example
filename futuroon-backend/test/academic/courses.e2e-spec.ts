import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { AcademicModule } from '../../src/modules/academic/infra/academic.module';
import { PrismaService } from '../../src/shared/infra/database/prisma.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { JwtAuthGuard } from '../../src/shared/api/guards/jwt-auth.guard';

describe('Courses (E2E)', () => {
  let app: INestApplication;

  const courseRepo = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const tagRepo = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AcademicModule],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .overrideProvider(PrismaService)
      .useValue({})
      .overrideProvider(ITransactionManager)
      .useValue({ run: jest.fn((callback) => callback()) })
      .overrideProvider('ICourseRepository')
      .useValue(courseRepo)
      .overrideProvider('ICourseTagRepository')
      .useValue(tagRepo)
      .compile();

    app = moduleFixture.createNestApplication();
    // Bypass authentication for tests: register a permissive global guard
    app.useGlobalGuards(
      new (class implements CanActivate {
        canActivate(): boolean {
          return true;
        }
      })(),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('POST /course-tags -> create tag', async () => {
    const tag = { id: 1, name: 'Tag A' };
    tagRepo.create.mockResolvedValue(tag);

    const server = app.getHttpServer();
    const res = await request(server)
      .post('/course-tags')
      .send({ name: 'Tag A' })
      .expect(201);

    expect(res.body).toEqual(tag);
    expect(tagRepo.create).toHaveBeenCalledWith({ name: 'Tag A' });
  });

  it('GET /course-tags -> list tags', async () => {
    const tags = [{ id: 1, name: 'T' }];
    tagRepo.findAll.mockResolvedValue(tags);

    const server = app.getHttpServer();
    const res = await request(server).get('/course-tags').expect(200);

    expect(res.body).toEqual(tags);
  });

  it('CRUD /courses', async () => {
    const created = { id: 10, name: 'C1', tags: [{ id: 1, name: 'T1' }] };
    courseRepo.create.mockResolvedValue(created);

    const server = app.getHttpServer();

    const postRes = await request(server)
      .post('/courses')
      .send({ name: 'C1', tagIds: [1] })
      .expect(201);
    expect(postRes.body).toEqual({
      id: 10,
      name: 'C1',
      tags: [{ id: 1, name: 'T1' }],
    });

    courseRepo.findAll.mockResolvedValue([created]);
    const listRes = await request(server).get('/courses').expect(200);
    expect(listRes.body).toHaveLength(1);

    courseRepo.findById.mockResolvedValue(created);
    const getRes = await request(server).get('/courses/10').expect(200);
    expect(getRes.body).toEqual(postRes.body);

    const updated = { id: 10, name: 'C1-updated', tags: [] };
    courseRepo.update.mockResolvedValue(updated);
    const putRes = await request(server)
      .put('/courses/10')
      .send({ name: 'C1-updated', tagIds: [] })
      .expect(200);
    expect(putRes.body).toEqual(updated);

    courseRepo.findById.mockResolvedValue({ id: 10 });
    courseRepo.delete.mockResolvedValue(undefined);
    await request(server).delete('/courses/10').expect(204);
    expect(courseRepo.delete).toHaveBeenCalledWith(10);
  });
});
