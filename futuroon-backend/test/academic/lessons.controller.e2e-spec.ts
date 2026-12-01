import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

import { LessonsController } from '../../src/modules/academic/api/lessons.controller';
import { UpdateLessonService } from '../../src/modules/academic/core/application/update-lesson.service';
import { DeleteLessonService } from '../../src/modules/academic/core/application/delete-lesson.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('Lessons Controller (E2E)', () => {
  let app: INestApplication;

  const mockUpdate = { execute: jest.fn() };
  const mockDelete = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [LessonsController],
      providers: [
        { provide: UpdateLessonService, useValue: mockUpdate },
        { provide: DeleteLessonService, useValue: mockDelete },
        { provide: ITransactionManager, useValue: mockTransaction },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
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

  it('PUT /lessons/:id -> update', async () => {
    const item = {
      id: 'id',
      title: 'B',
      description: 'D',
      duration: 2,
      order: 1,
      type: 'TEORICA',
      syllabusId: 'syllabus-id',
    };
    mockUpdate.execute.mockResolvedValue(item);

    const res = await request(app.getHttpServer())
      .put('/lessons/id')
      .send({ title: 'B' })
      .expect(200);

    expect(res.body.title).toBe('B');
    expect(mockUpdate.execute).toHaveBeenCalledWith('id', {
      title: 'B',
      description: undefined,
      duration: undefined,
      order: undefined,
      type: undefined,
    });
  });

  it('DELETE /lessons/:id -> delete', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer()).delete('/lessons/id').expect(204);
    expect(mockDelete.execute).toHaveBeenCalledWith('id');
  });
});
