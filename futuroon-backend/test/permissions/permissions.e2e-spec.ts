import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Server } from 'http';

import { PermissionsModule } from '../../src/modules/permissions/infra/permissions.module';
import { IPermissionRepository } from '../../src/modules/permissions/core/ports/permission-repository.port';
import { Permission } from '../../src/modules/permissions/core/domain/permission.entity';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';

describe('Permissions Controller (E2E)', () => {
  let app: INestApplication;
  let repoMock: jest.Mocked<IPermissionRepository>;

  beforeAll(async () => {
    // Mock do repositório
    const mockPermissionRepo = {
      findAll: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PermissionsModule],
    })
      .overrideProvider(IPermissionRepository)
      .useValue(mockPermissionRepo)
      .overrideGuard(AuthGuard('jwt'))
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    repoMock =
      mockPermissionRepo as unknown as jest.Mocked<IPermissionRepository>;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /permissions', () => {
    it('should return a list of permissions (200)', async () => {
      const permissions = [
        new Permission({
          id: 1,
          module: UserRole.COORDINATOR,
          description: 'Coordenação',
        }),
        new Permission({
          id: 2,
          module: UserRole.HUMAN_RESOURCES,
          description: 'RH',
        }),
      ];

      repoMock.findAll.mockResolvedValue(permissions);

      const server = app.getHttpServer() as unknown as Server;

      const response = await request(server).get('/permissions').expect(200);

      const body = response.body as Permission[];
      expect(body).toHaveLength(2);
      expect(body[0]).toEqual({
        id: 1,
        module: UserRole.COORDINATOR,
        description: 'Coordenação',
      });
      expect(repoMock.findAll).toHaveBeenCalledTimes(1);
    });

    it('should return empty array if no permissions found', async () => {
      repoMock.findAll.mockResolvedValue([]);

      const server = app.getHttpServer() as unknown as Server;

      const response = await request(server).get('/permissions').expect(200);

      expect(response.body).toEqual([]);
    });
  });
});
