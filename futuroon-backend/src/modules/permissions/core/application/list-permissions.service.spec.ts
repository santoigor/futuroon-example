import { Test, TestingModule } from '@nestjs/testing';
import { ListPermissionsService } from './list-permissions.service';
import { IPermissionRepository } from '../ports/permission-repository.port';
import { Permission } from '../domain/permission.entity';
import { UserRole } from '../domain/enums/user-role.enum';

describe('ListPermissionsService', () => {
  let service: ListPermissionsService;
  let permissionRepo: jest.Mocked<IPermissionRepository>;

  const mockPermissionRepository: jest.Mocked<IPermissionRepository> = {
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListPermissionsService,
        {
          provide: IPermissionRepository,
          useValue: mockPermissionRepository,
        },
      ],
    }).compile();

    service = module.get<ListPermissionsService>(ListPermissionsService);
    permissionRepo = module.get(IPermissionRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('execute', () => {
    it('should return a list of permissions', async () => {
      // ARRANGE
      const expectedPermissions = [
        new Permission({
          id: 1,
          module: UserRole.COORDINATOR,
          description: 'Acesso total de coordenação',
        }),
        new Permission({
          id: 2,
          module: UserRole.HUMAN_RESOURCES,
          description: 'Acesso restrito ao RH',
        }),
      ];

      mockPermissionRepository.findAll.mockResolvedValue(expectedPermissions);

      // ACT
      const result = await service.execute();

      // ASSERT
      expect(permissionRepo.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedPermissions);
      expect(result[0].module).toBe(UserRole.COORDINATOR);
    });

    it('should return an empty list if no permissions found', async () => {
      // ARRANGE
      mockPermissionRepository.findAll.mockResolvedValue([]);

      // ACT
      const result = await service.execute();

      // ASSERT
      expect(permissionRepo.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([]);
    });
  });
});
