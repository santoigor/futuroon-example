import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AuthGuard } from '@nestjs/passport';
import type { ExecutionContext } from '@nestjs/common';

import { UsersController } from '../../src/modules/users/api/users.controller'; // Ajuste o caminho
import { InviteUserService } from '../../src/modules/users/core/application/invite-user.service';
import { GetUserManagementByIdService } from '../../src/modules/users/core/application/get-user-management-by-id.service';
import { ListUsersService } from '../../src/modules/users/core/application/list-users.service';
import { ListPendingUsersService } from '../../src/modules/users/core/application/list-pending-users.service';
import { FindUserByEmailService } from '../../src/modules/users/core/application/find-user-by-email.service';
import { ListInstructorsService } from '../../src/modules/users/core/application/list-instructors.service';
import { ListInstructorsDirectoryService } from '../../src/modules/users/core/application/list-instructors-directory.service';
import { GetInstructorDetailsService } from '../../src/modules/users/core/application/get-instructor-details.service';
import { RedefineVolunteerPasswordService } from '../../src/modules/users/core/application/redefine-volunteer-password.service';
import { UpdateUserAdminService } from '../../src/modules/users/core/application/update-user-admin.service';
import { UpdateUserRolesService } from '../../src/modules/users/core/application/update-user-roles.service';
import { ToggleUserStatusService } from '../../src/modules/users/core/application/toggle-user-status.service';
import { DeleteUserService } from '../../src/modules/users/core/application/delete-user.service';

import { User } from '../../src/modules/users/core/domain/user.entity';
import { PersonalInformation } from '../../src/modules/users/core/domain/personal-information.entity';
import { IUserRepository } from '../../src/modules/users/core/ports/user-repository.port';
import { IPersonalInformationRepository } from '../../src/modules/users/core/ports/personal-information-repository.port';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { ITransactionManager } from '../../src/shared/core/ports/transaction-manager.port';
import { JwtAuthGuard } from '../../src/shared/api/guards/jwt-auth.guard';

describe('Users Controller (E2E)', () => {
  let app: INestApplication;
  let repositoryMock: jest.Mocked<IUserRepository>;
  let personalInformationRepositoryMock: jest.Mocked<IPersonalInformationRepository>;

  beforeAll(async () => {
    const repoMock = {
      findByEmail: jest.fn(),
      createInvite: jest.fn(),
      findAll: jest.fn(),
      findAllWithFilters: jest.fn(),
      findPending: jest.fn(),
      findByRole: jest.fn(),
      findInstructorDirectory: jest.fn(),
      findInstructorDetails: jest.fn(),
      updatePassword: jest.fn(),
      updateUser: jest.fn(),
      updateRoles: jest.fn(),
      findById: jest.fn(),
      deleteById: jest.fn(),
    };

    const personalInfoRepoMock = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
    };

    const transactionManagerMock = {
      run: jest.fn((callback) => callback()),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      // 🚀 ESTRATÉGIA LOOKUP: Apenas o Controller e seus Services diretos
      controllers: [UsersController],
      providers: [
        InviteUserService,
        GetUserManagementByIdService,
        ListUsersService,
        ListPendingUsersService,
        ListInstructorsService,
        ListInstructorsDirectoryService,
        GetInstructorDetailsService,
        RedefineVolunteerPasswordService,
        FindUserByEmailService,
        UpdateUserAdminService,
        UpdateUserRolesService,
        ToggleUserStatusService,
        DeleteUserService,

        // Mock do Repositório (usamos token string para injeção)
        { provide: IUserRepository, useValue: repoMock },
        {
          provide: IPersonalInformationRepository,
          useValue: personalInfoRepoMock,
        },
        { provide: ITransactionManager, useValue: transactionManagerMock },
      ],
    })
      // Bypass Guards
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest<{
            headers: Record<string, string | string[] | undefined>;
            user?: {
              id: string;
              email: string;
              roles: string[];
              sessionId: string;
            };
          }>();

          const rawRoles = req.headers['x-user-roles'];
          const rolesString = Array.isArray(rawRoles)
            ? rawRoles.join(',')
            : (rawRoles ?? UserRole.ADMIN);

          req.user = {
            id: 'actor-user-id',
            email: 'actor@test.com',
            roles: rolesString
              .split(',')
              .map((role) => role.trim())
              .filter((role) => role.length > 0),
            sessionId: 'session-id',
          };

          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    repositoryMock = repoMock as unknown as jest.Mocked<IUserRepository>;
    personalInformationRepositoryMock =
      personalInfoRepoMock as unknown as jest.Mocked<IPersonalInformationRepository>;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    personalInformationRepositoryMock.create.mockResolvedValue(
      new PersonalInformation({
        id: 'pi-default',
        cpf: '123.456.789-00',
      }),
    );
    personalInformationRepositoryMock.findById.mockResolvedValue(null);
  });

  describe('POST /users/invite', () => {
    const validPayload = {
      email: 'novo.usuario@teste.com',
      name: 'Novo Usuário',
      socialName: 'Novo Usuario',
      roles: [UserRole.COORDINATOR],
    };

    it('should create a user invite successfully (201)', async () => {
      repositoryMock.findByEmail.mockResolvedValue(null);
      repositoryMock.createInvite.mockResolvedValue(
        new User({
          id: 'uuid-123',
          email: validPayload.email,
          name: validPayload.name,
          socialName: validPayload.socialName,
          passwordHash: 'hash',
          isActive: true,
          mustChangePassword: true,
          roles: [UserRole.COORDINATOR],
        }),
      );

      const response = await request(app.getHttpServer())
        .post('/users/invite')
        .send(validPayload)
        .expect(201);

      expect(response.body).toEqual({
        userId: 'uuid-123',
        email: validPayload.email,
        temporaryPassword: expect.any(String),
        message: expect.any(String),
      });
      expect(repositoryMock.createInvite).toHaveBeenCalled();
    });

    it('should return 409 Conflict if email already exists', async () => {
      repositoryMock.findByEmail.mockResolvedValue(
        new User({
          id: '1',
          email: 'x',
          name: 'x',
          passwordHash: 'x',
          isActive: true,
        }),
      );
      await request(app.getHttpServer())
        .post('/users/invite')
        .send(validPayload)
        .expect(409);
    });

    it('should return 400 Bad Request on invalid data', async () => {
      await request(app.getHttpServer())
        .post('/users/invite')
        .send({ email: 'inv', roles: 'not-array' })
        .expect(400);
    });
  });

  describe('GET /users', () => {
    it('should return a list of users (200)', async () => {
      repositoryMock.findAllWithFilters.mockResolvedValue([
        new User({
          id: '1',
          email: 'admin@test.com',
          name: 'Admin',
          passwordHash: 'hash',
          isActive: true,
        }),
      ]);

      const response = await request(app.getHttpServer())
        .get('/users')
        .expect(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].email).toBe('admin@test.com');
    });

    it('should filter out ADMIN users for coordinator actor (200)', async () => {
      repositoryMock.findAllWithFilters.mockResolvedValue([
        new User({
          id: '1',
          email: 'admin@test.com',
          name: 'Admin',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.ADMIN],
        }),
        new User({
          id: '2',
          email: 'instrutor@test.com',
          name: 'Instrutor',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.INSTRUTOR],
        }),
      ]);

      const response = await request(app.getHttpServer())
        .get('/users')
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].email).toBe('instrutor@test.com');
      expect(response.body[0].roles).toContain(UserRole.INSTRUTOR);
    });
  });

  describe('GET /users/:id', () => {
    it('should return user by id (200)', async () => {
      const userId = '550e8400-e29b-41d4-a716-446655440042';
      repositoryMock.findById.mockResolvedValue(
        new User({
          id: userId,
          email: 'user42@test.com',
          name: 'User 42',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.INSTRUTOR],
        }),
      );

      const response = await request(app.getHttpServer())
        .get(`/users/${userId}`)
        .expect(200);

      expect(response.body.id).toBe(userId);
      expect(response.body.email).toBe('user42@test.com');
    });

    it('should return 404 when user is not found', async () => {
      const missingUserId = '550e8400-e29b-41d4-a716-446655440099';
      repositoryMock.findById.mockResolvedValue(null);

      await request(app.getHttpServer())
        .get(`/users/${missingUserId}`)
        .expect(404);
    });

    it('should return 403 when coordinator tries to view ADMIN user', async () => {
      const adminId = '550e8400-e29b-41d4-a716-446655440001';
      repositoryMock.findById.mockResolvedValue(
        new User({
          id: adminId,
          email: 'admin@test.com',
          name: 'Admin',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.ADMIN],
        }),
      );

      await request(app.getHttpServer())
        .get(`/users/${adminId}`)
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(403);
    });
  });

  describe('GET /users/pending', () => {
    it('should return pending users (200)', async () => {
      repositoryMock.findPending.mockResolvedValue([
        new User({
          id: '2',
          email: 'pending@test.com',
          name: 'P',
          passwordHash: 'temp_hash',
          isActive: true,
        }),
      ]);

      const response = await request(app.getHttpServer())
        .get('/users/pending')
        .expect(200);
      expect(response.body).toHaveLength(1);
    });
  });

  describe('GET /users/instructors', () => {
    it('should return instructors (200)', async () => {
      repositoryMock.findByRole.mockResolvedValue([
        new User({
          id: '3',
          email: 'instrutor@test.com',
          name: 'Instrutor',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.INSTRUTOR],
        }),
      ]);

      const response = await request(app.getHttpServer())
        .get('/users/instructors')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].email).toBe('instrutor@test.com');
    });

    it('should allow coordinator to access instructors list (200)', async () => {
      repositoryMock.findByRole.mockResolvedValue([
        new User({
          id: '3',
          email: 'instrutor@test.com',
          name: 'Instrutor',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.INSTRUTOR],
        }),
      ]);

      const response = await request(app.getHttpServer())
        .get('/users/instructors')
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(repositoryMock.findByRole).toHaveBeenCalledWith(
        UserRole.INSTRUTOR,
      );
    });
  });

  describe('GET /users/instructors/directory', () => {
    const directoryResult = {
      items: [
        {
          id: 'instructor-1',
          name: 'Instrutor',
          email: 'instrutor@test.com',
          phone: '11999998888',
          isActive: true,
          createdAt: new Date('2026-03-10T12:00:00.000Z'),
          classesCount: 3,
          activeClassesCount: 1,
        },
      ],
      total: 1,
      summary: { total: 2, active: 1, withClasses: 1 },
    };

    it('should return a paginated directory with the summary (200)', async () => {
      repositoryMock.findInstructorDirectory.mockResolvedValue(directoryResult);

      const response = await request(app.getHttpServer())
        .get('/users/instructors/directory')
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(200);

      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]).toMatchObject({
        id: 'instructor-1',
        email: 'instrutor@test.com',
        classesCount: 3,
        activeClassesCount: 1,
      });
      expect(response.body).toMatchObject({
        page: 0,
        pageSize: 10,
        total: 1,
        totalPages: 1,
        summary: { total: 2, active: 1, withClasses: 1 },
      });
    });

    it('should forward search, status and pagination to the repository (200)', async () => {
      repositoryMock.findInstructorDirectory.mockResolvedValue({
        ...directoryResult,
        items: [],
        total: 0,
      });

      await request(app.getHttpServer())
        .get('/users/instructors/directory')
        .query({ page: 2, pageSize: 5, search: 'maria', status: 'false' })
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(200);

      expect(repositoryMock.findInstructorDirectory).toHaveBeenCalledWith({
        page: 2,
        pageSize: 5,
        search: 'maria',
        status: false,
      });
    });

    it('should reject a non boolean status (400)', async () => {
      await request(app.getHttpServer())
        .get('/users/instructors/directory')
        .query({ status: 'talvez' })
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(400);

      expect(repositoryMock.findInstructorDirectory).not.toHaveBeenCalled();
    });
  });

  describe('GET /users/instructors/:id', () => {
    const instructorId = '3f1e4b1a-8c5d-4a2b-9f7e-6d5c4b3a2e11';

    it('should return the instructor details with the classes (200)', async () => {
      repositoryMock.findInstructorDetails.mockResolvedValue({
        id: instructorId,
        name: 'Instrutor',
        socialName: null,
        email: 'instrutor@test.com',
        phone: '11999998888',
        isActive: true,
        createdAt: new Date('2026-03-10T12:00:00.000Z'),
        cpf: '123.456.789-00',
        birthDate: new Date('1990-05-20T00:00:00.000Z'),
        classes: [
          {
            id: 'class-1',
            code: 'TURMA-2026-01',
            status: 'EM_ANDAMENTO',
            startDate: new Date('2026-03-10T00:00:00.000Z'),
            endDate: new Date('2026-06-10T00:00:00.000Z'),
            syllabusTitle: 'Lógica de Programação',
          },
        ],
      });

      const response = await request(app.getHttpServer())
        .get(`/users/instructors/${instructorId}`)
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(200);

      expect(repositoryMock.findInstructorDetails).toHaveBeenCalledWith(
        instructorId,
      );
      expect(response.body).toMatchObject({
        id: instructorId,
        email: 'instrutor@test.com',
        cpf: '123.456.789-00',
      });
      expect(response.body.classes).toHaveLength(1);
      expect(response.body.classes[0].syllabusTitle).toBe(
        'Lógica de Programação',
      );
    });

    it('should return 404 when the user is not an instructor', async () => {
      repositoryMock.findInstructorDetails.mockResolvedValue(null);

      await request(app.getHttpServer())
        .get(`/users/instructors/${instructorId}`)
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(404);
    });

    it('should return 400 for an invalid uuid', async () => {
      await request(app.getHttpServer())
        .get('/users/instructors/nao-e-uuid')
        .set('x-user-roles', UserRole.COORDINATOR)
        .expect(400);

      expect(repositoryMock.findInstructorDetails).not.toHaveBeenCalled();
    });
  });

  describe('POST /users/volunteer/redefine-password', () => {
    it('should redefine volunteer password successfully (200)', async () => {
      const userId = '550e8400-e29b-41d4-a716-446655440000';

      repositoryMock.findById.mockResolvedValue(
        new User({
          id: userId,
          email: 'voluntario@test.com',
          name: 'Voluntário',
          passwordHash: 'old-hash',
          isActive: true,
        }),
      );

      repositoryMock.updatePassword.mockResolvedValue(undefined);

      const response = await request(app.getHttpServer())
        .post('/users/volunteer/redefine-password')
        .send({ userId })
        .expect(200);

      expect(response.body).toEqual({
        temporaryPassword: expect.any(String),
        message:
          'Senha redefinida com sucesso. Entregue as credenciais ao usuário.',
      });

      expect(repositoryMock.updatePassword).toHaveBeenCalledWith(
        userId,
        expect.any(String),
        true,
      );
    });

    it('should return 404 when user does not exist', async () => {
      const userId = '550e8400-e29b-41d4-a716-446655440000';
      repositoryMock.findById.mockResolvedValue(null);

      await request(app.getHttpServer())
        .post('/users/volunteer/redefine-password')
        .send({ userId })
        .expect(404);
    });
  });

  describe('PUT /users/:id', () => {
    it('should update user and return updated payload (200)', async () => {
      repositoryMock.findById
        .mockResolvedValueOnce(
          new User({
            id: 'user-1',
            email: 'old@teste.com',
            name: 'Nome Antigo',
            passwordHash: 'hash',
            isActive: true,
          }),
        )
        .mockResolvedValueOnce(
          new User({
            id: 'user-1',
            email: 'novo@teste.com',
            name: 'Nome Novo',
            passwordHash: 'hash',
            isActive: true,
            phone: '(21) 99999-9999',
          }),
        );

      const response = await request(app.getHttpServer())
        .put('/users/user-1')
        .send({
          name: 'Nome Novo',
          email: 'novo@teste.com',
          cpf: '123.456.789-00',
          phone: '(21) 99999-9999',
        })
        .expect(200);

      expect(response.body.id).toBe('user-1');
      expect(response.body.email).toBe('novo@teste.com');
    });

    it('should return 404 when user does not exist', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await request(app.getHttpServer())
        .put('/users/missing-user')
        .send({
          name: 'Nome',
          email: 'nome@teste.com',
          cpf: '123.456.789-00',
        })
        .expect(404);
    });

    it('should return 400 on invalid payload', async () => {
      await request(app.getHttpServer())
        .put('/users/user-1')
        .send({
          name: '',
          email: 'invalido',
          cpf: '',
        })
        .expect(400);
    });
  });

  describe('PATCH /users/:id/status', () => {
    it('should toggle user status successfully (200)', async () => {
      repositoryMock.findById
        .mockResolvedValueOnce(
          new User({
            id: 'user-2',
            email: 'status@teste.com',
            name: 'Status User',
            passwordHash: 'hash',
            isActive: true,
          }),
        )
        .mockResolvedValueOnce(
          new User({
            id: 'user-2',
            email: 'status@teste.com',
            name: 'Status User',
            passwordHash: 'hash',
            isActive: false,
          }),
        );

      const response = await request(app.getHttpServer())
        .patch('/users/user-2/status')
        .expect(200);

      expect(response.body.id).toBe('user-2');
      expect(response.body.isActive).toBe(false);
    });

    it('should return 404 when user does not exist', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await request(app.getHttpServer())
        .patch('/users/missing-user/status')
        .expect(404);
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete user successfully (204)', async () => {
      repositoryMock.findById.mockResolvedValue(
        new User({
          id: 'user-3',
          email: 'remove@teste.com',
          name: 'Remove User',
          passwordHash: 'hash',
          isActive: true,
        }),
      );
      repositoryMock.deleteById.mockResolvedValue(undefined);

      await request(app.getHttpServer()).delete('/users/user-3').expect(204);

      expect(repositoryMock.deleteById).toHaveBeenCalledWith('user-3');
    });

    it('should return 404 when user does not exist', async () => {
      repositoryMock.findById.mockResolvedValue(null);

      await request(app.getHttpServer())
        .delete('/users/missing-user')
        .expect(404);
    });
  });

  describe('PATCH /users/:id/roles', () => {
    it('should update user roles successfully (200)', async () => {
      const userId = 'user-roles-update';
      const newRoles = [UserRole.COORDINATOR, UserRole.INSTRUTOR];

      repositoryMock.findById.mockResolvedValueOnce(
        new User({
          id: userId,
          email: 'user@test.com',
          name: 'User With Roles',
          passwordHash: 'hash',
          isActive: true,
          roles: [UserRole.INSTRUTOR],
        }),
      );

      repositoryMock.updateRoles.mockResolvedValue(undefined);

      repositoryMock.findById.mockResolvedValueOnce(
        new User({
          id: userId,
          email: 'user@test.com',
          name: 'User With Roles',
          passwordHash: 'hash',
          isActive: true,
          roles: newRoles,
        }),
      );

      const response = await request(app.getHttpServer())
        .patch(`/users/${userId}/roles`)
        .send({ roles: newRoles })
        .expect(200);

      expect(response.body.id).toBe(userId);
      expect(response.body.roles).toEqual(newRoles);
      expect(repositoryMock.updateRoles).toHaveBeenCalledWith(userId, newRoles);
    });

    it('should add ADMIN role to INSTRUTOR user (200)', async () => {
      const userId = 'user-add-admin';
      const initialRoles = [UserRole.INSTRUTOR];
      const updatedRoles = [UserRole.ADMIN, UserRole.INSTRUTOR];

      repositoryMock.findById.mockResolvedValueOnce(
        new User({
          id: userId,
          email: 'instrutor@test.com',
          name: 'Instrutor',
          passwordHash: 'hash',
          isActive: true,
          roles: initialRoles,
        }),
      );

      repositoryMock.updateRoles.mockResolvedValue(undefined);

      repositoryMock.findById.mockResolvedValueOnce(
        new User({
          id: userId,
          email: 'instrutor@test.com',
          name: 'Instrutor',
          passwordHash: 'hash',
          isActive: true,
          roles: updatedRoles,
        }),
      );

      const response = await request(app.getHttpServer())
        .patch(`/users/${userId}/roles`)
        .send({ roles: updatedRoles })
        .expect(200);

      expect(response.body.roles).toContain(UserRole.ADMIN);
      expect(response.body.roles).toContain(UserRole.INSTRUTOR);
    });

    it('should return 400 when roles array is empty', async () => {
      const userId = 'user-empty-roles';

      await request(app.getHttpServer())
        .patch(`/users/${userId}/roles`)
        .send({ roles: [] })
        .expect(400);
    });

    it('should return 400 when roles is not an array', async () => {
      const userId = 'user-invalid-roles';

      await request(app.getHttpServer())
        .patch(`/users/${userId}/roles`)
        .send({ roles: 'ADMIN' })
        .expect(400);
    });

    it('should return 404 when user does not exist', async () => {
      const userId = 'non-existent-user';
      repositoryMock.findById.mockResolvedValueOnce(null);

      await request(app.getHttpServer())
        .patch(`/users/${userId}/roles`)
        .send({ roles: [UserRole.ADMIN] })
        .expect(404);
    });
  });
});
