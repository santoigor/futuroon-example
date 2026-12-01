import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { JwtAuthGuard } from '../../src/shared/api/guards/jwt-auth.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

import { CoursesController } from '../../src/modules/academic/api/courses.controller';
import { CreateCourseService } from '../../src/modules/academic/core/application/create-course.service';
import { ListCoursesService } from '../../src/modules/academic/core/application/list-courses.service';
import { GetCourseService } from '../../src/modules/academic/core/application/get-course.service';
import { UpdateCourseService } from '../../src/modules/academic/core/application/update-course.service';
import { DeleteCourseService } from '../../src/modules/academic/core/application/delete-course.service';
import { ListCourseLookupService } from '../../src/modules/academic/core/application/list-course-lookup.service';

describe('Courses Controller (E2E)', () => {
  let app: INestApplication;

  const mockCreate = { execute: jest.fn() };
  const mockList = { execute: jest.fn() };
  const mockGet = { execute: jest.fn() };
  const mockUpdate = { execute: jest.fn() };
  const mockDelete = { execute: jest.fn() };
  const mockLookup = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [CoursesController],
      providers: [
        { provide: CreateCourseService, useValue: mockCreate },
        { provide: ListCoursesService, useValue: mockList },
        { provide: GetCourseService, useValue: mockGet },
        { provide: UpdateCourseService, useValue: mockUpdate },
        { provide: DeleteCourseService, useValue: mockDelete },
        { provide: ListCourseLookupService, useValue: mockLookup },
        { provide: ITransactionManager, useValue: mockTransaction },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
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
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  it('POST /courses -> create course', async () => {
    const created = { id: 1, name: 'Course A', tags: [] };
    mockCreate.execute.mockResolvedValue(created);

    const res = await request(app.getHttpServer())
      .post('/courses')
      .send({ name: 'Course A' })
      .expect(201);
    expect(res.body).toEqual(created);
    expect(mockCreate.execute).toHaveBeenCalledWith({
      name: 'Course A',
      tagIds: undefined,
    });
  });

  it('GET /courses -> list', async () => {
    const list = [{ id: 1, name: 'Course A', tags: [] }];
    mockList.execute.mockResolvedValue(list);

    const res = await request(app.getHttpServer()).get('/courses').expect(200);
    expect(res.body).toEqual(list);
    expect(mockList.execute).toHaveBeenCalledWith({ sortOrder: 'asc' });
  });

  it('GET /courses -> list with desc sort', async () => {
    const list = [{ id: 1, name: 'Course A', tags: [] }];
    mockList.execute.mockResolvedValue(list);

    await request(app.getHttpServer())
      .get('/courses?sortOrder=desc')
      .expect(200);

    expect(mockList.execute).toHaveBeenCalledWith({ sortOrder: 'desc' });
  });

  it('GET /courses/lookup -> list', async () => {
    const list = [{ id: 1, name: 'Course A', tags: [] }];
    mockLookup.execute.mockResolvedValue(list);

    const res = await request(app.getHttpServer())
      .get('/courses/lookup')
      .expect(200);
    expect(res.body).toEqual([{ id: 1, name: 'Course A' }]);
    expect(mockLookup.execute).toHaveBeenCalledWith({ sortOrder: 'asc' });
  });

  it('GET /courses/:id -> get', async () => {
    const item = { id: 2, name: 'C2', tags: [] };
    mockGet.execute.mockResolvedValue(item);

    const res = await request(app.getHttpServer())
      .get('/courses/2')
      .expect(200);
    expect(res.body).toEqual(item);
    expect(mockGet.execute).toHaveBeenCalledWith(2);
  });

  it('PUT /courses/:id -> update', async () => {
    const updated = { id: 2, name: 'C2-upd', tags: [] };
    mockUpdate.execute.mockResolvedValue(updated);

    const res = await request(app.getHttpServer())
      .put('/courses/2')
      .send({ name: 'C2-upd' })
      .expect(200);
    expect(res.body).toEqual(updated);
    expect(mockUpdate.execute).toHaveBeenCalledWith(2, {
      name: 'C2-upd',
      tagIds: undefined,
    });
  });

  it('DELETE /courses/:id -> delete', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer()).delete('/courses/2').expect(204);
    expect(mockDelete.execute).toHaveBeenCalledWith(2);
  });
});
