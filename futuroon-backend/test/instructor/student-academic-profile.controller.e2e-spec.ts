import { Test, TestingModule } from '@nestjs/testing';
import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  NotFoundException,
} from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';

import { StudentAcademicProfileController } from '../../src/modules/instructor/api/student-academic-profile.controller';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { GetStudentAcademicProfileService } from '../../src/modules/instructor/core/application/get-student-academic-profile.service';
import { CreatePedagogicalNoteService } from '../../src/modules/instructor/core/application/create-pedagogical-note.service';
import { StudentProfileViewPolicy } from '../../src/modules/instructor/api/policies/student-profile-view.policy';
import {
  StudentCoordinatorResponseDto,
  StudentInstructorResponseDto,
} from '../../src/modules/instructor/api/dtos/student-academic-profile-response.dto';

describe('StudentAcademicProfileController (E2E)', () => {
  let app: INestApplication;

  const mockProfileService = { execute: jest.fn() };
  const mockCreateNoteService = { execute: jest.fn() };
  const mockStudentProfileViewPolicy = {
    resolveResponse: jest.fn((result: unknown, user: { roles: string[] }) => {
      if (user.roles.includes('ADMIN') || user.roles.includes('COORDINATOR')) {
        return StudentCoordinatorResponseDto.fromResult(
          result as Parameters<
            typeof StudentCoordinatorResponseDto.fromResult
          >[0],
        );
      }

      return StudentInstructorResponseDto.fromResult(
        result as Parameters<typeof StudentInstructorResponseDto.fromResult>[0],
      );
    }),
  };
  const mockTransactionManager = {
    run: jest.fn((callback: () => Promise<unknown>) => callback()),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [StudentAcademicProfileController],
      providers: [
        {
          provide: GetStudentAcademicProfileService,
          useValue: mockProfileService,
        },
        {
          provide: CreatePedagogicalNoteService,
          useValue: mockCreateNoteService,
        },
        {
          provide: StudentProfileViewPolicy,
          useValue: mockStudentProfileViewPolicy,
        },
        { provide: ITransactionManager, useValue: mockTransactionManager },
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context
            .switchToHttp()
            .getRequest<{ user?: { id: string; roles: string[] } }>();
          req.user = { id: 'author-id', roles: ['COORDINATOR'] };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalGuards(
      new (class implements CanActivate {
        canActivate(context: ExecutionContext): boolean {
          const req = context
            .switchToHttp()
            .getRequest<{ user?: { id: string; roles: string[] } }>();
          req.user = { id: 'author-id', roles: ['COORDINATOR'] };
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

  it('GET /students/:id/academic-profile', async () => {
    mockProfileService.execute.mockResolvedValue({
      studentId: 'student-id',
      studentName: 'Aluno',
      enrolledAt: new Date('2026-02-26T16:40:00.000Z'),
      classes: [],
      notes: [],
    });

    await request(app.getHttpServer())
      .get('/students/student-id/academic-profile')
      .expect(200);

    expect(mockProfileService.execute).toHaveBeenCalledWith('student-id');
  });

  it('GET /students/:id/academic-profile -> 404 quando aluno não existe', async () => {
    mockProfileService.execute.mockRejectedValue(
      new NotFoundException('Aluno não encontrado.'),
    );

    await request(app.getHttpServer())
      .get('/students/student-not-found/academic-profile')
      .expect(404);
  });

  it('POST /students/:id/notes', async () => {
    mockCreateNoteService.execute.mockResolvedValue({
      id: 'note-id',
      studentId: 'student-id',
      authorId: 'author-id',
      classId: 'class-id',
      type: 'GERAL',
      title: 'Participação',
      observation: 'Boa participação',
      createdAt: new Date('2026-02-28T10:00:00.000Z'),
    });

    await request(app.getHttpServer())
      .post('/students/student-id/notes')
      .send({
        type: 'GERAL',
        title: 'Participação',
        observation: 'Boa participação',
        classId: 'class-id',
      })
      .expect(201);

    expect(mockCreateNoteService.execute).toHaveBeenCalledWith({
      studentId: 'student-id',
      authorId: 'author-id',
      classId: 'class-id',
      type: 'GERAL',
      title: 'Participação',
      observation: 'Boa participação',
    });
  });

  it('POST /students/:id/notes -> 404 quando vínculo não existe', async () => {
    mockCreateNoteService.execute.mockRejectedValue(
      new NotFoundException(
        'Não foi possível criar anotação para os vínculos informados.',
      ),
    );

    await request(app.getHttpServer())
      .post('/students/student-id/notes')
      .send({
        type: 'GERAL',
        title: 'Participação',
        observation: 'Boa participação',
        classId: 'class-not-found',
      })
      .expect(404);
  });
});
