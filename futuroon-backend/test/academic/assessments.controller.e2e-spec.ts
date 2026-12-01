import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, CanActivate } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import request from 'supertest';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

import { AssessmentsController } from '../../src/modules/academic/api/assessments.controller';
import { DeleteAssessmentService } from '../../src/modules/academic/core/application/delete-assessment.service';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';

describe('Assessments Controller (E2E)', () => {
  let app: INestApplication;

  const mockDelete = { execute: jest.fn() };
  const mockTransaction = {
    run: jest.fn((callback) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AssessmentsController],
      providers: [
        { provide: DeleteAssessmentService, useValue: mockDelete },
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
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  it('DELETE /assessments/:id -> delete', async () => {
    mockDelete.execute.mockResolvedValue(undefined);

    await request(app.getHttpServer()).delete('/assessments/id').expect(204);
    expect(mockDelete.execute).toHaveBeenCalledWith('id');
  });
});
