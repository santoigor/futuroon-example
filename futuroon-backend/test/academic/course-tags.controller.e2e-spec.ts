import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  NotFoundException,
  CanActivate,
} from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

import { CourseTagsController } from '../../src/modules/academic/api/course-tags.controller';
import { CreateCourseTagService } from '../../src/modules/academic/core/application/create-course-tag.service';
import { ListCourseTagsService } from '../../src/modules/academic/core/application/list-course-tags.service';
import { DeleteCourseTagService } from '../../src/modules/academic/core/application/delete-course-tag.service';

describe('CourseTags Controller (E2E)', () => {
  let app: INestApplication;

  const mockCreate = { execute: jest.fn() };
  const mockList = { execute: jest.fn() };
  const mockDelete = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [CourseTagsController],
      providers: [
        { provide: CreateCourseTagService, useValue: mockCreate },
        { provide: ListCourseTagsService, useValue: mockList },
        { provide: DeleteCourseTagService, useValue: mockDelete },
        { provide: ITransactionManager, useValue: mockTransaction },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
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

  it('POST /course-tags -> create tag', async () => {
    const tag = { id: 1, name: 'Tag A' };
    mockCreate.execute.mockResolvedValue(tag);

    const res = await request(app.getHttpServer())
      .post('/course-tags')
      .send({ name: 'Tag A' })
      .expect(201);
    expect(res.body).toEqual(tag);
    expect(mockCreate.execute).toHaveBeenCalledWith({ name: 'Tag A' });
  });

  it('GET /course-tags -> list', async () => {
    const tags = [{ id: 1, name: 'Tag A' }];
    mockList.execute.mockResolvedValue(tags);

    const res = await request(app.getHttpServer())
      .get('/course-tags')
      .expect(200);
    expect(res.body).toEqual(tags);
    expect(mockList.execute).toHaveBeenCalledWith({ sortOrder: 'asc' });
  });

  it('GET /course-tags -> list with desc sort', async () => {
    const tags = [{ id: 1, name: 'Tag A' }];
    mockList.execute.mockResolvedValue(tags);

    await request(app.getHttpServer())
      .get('/course-tags?sortOrder=desc')
      .expect(200);

    expect(mockList.execute).toHaveBeenCalledWith({ sortOrder: 'desc' });
  });

  it('DELETE /course-tags/:id -> 204 when deleted', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer()).delete('/course-tags/1').expect(204);
    expect(mockDelete.execute).toHaveBeenCalledWith(1);
  });

  it('DELETE /course-tags/:id -> 404 when not found', async () => {
    mockDelete.execute.mockRejectedValue(new NotFoundException());

    const res = await request(app.getHttpServer())
      .delete('/course-tags/999')
      .expect(404);
    expect(mockDelete.execute).toHaveBeenCalledWith(999);
    expect(res.body).toHaveProperty('statusCode', 404);
  });
});
