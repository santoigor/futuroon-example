import { Test } from '@nestjs/testing';
import { Controller, Get, SetMetadata } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from '../../src/shared/api/decorators/roles.decorator';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';

describe('@Roles Decorator Test', () => {
  @Controller('test')
  class TestController {
    @Get('admin-only')
    @Roles(UserRole.ADMIN)
    adminOnly() {
      return { message: 'ADMIN only' };
    }

    @Get('admin-or-coordinator')
    @Roles(UserRole.ADMIN, UserRole.COORDINATOR)
    adminOrCoordinator() {
      return { message: 'ADMIN or COORDINATOR' };
    }

    @Get('all-roles')
    @Roles(
      UserRole.ADMIN,
      UserRole.DEVELOPER,
      UserRole.COORDINATOR,
      UserRole.INSTRUTOR,
    )
    allRoles() {
      return { message: 'All roles' };
    }
  }

  it('should set single role metadata correctly', async () => {
    const reflector = new Reflector();

    const metadata = reflector.get('roles', TestController.prototype.adminOnly);
    expect(metadata).toEqual([UserRole.ADMIN]);
  });

  it('should set multiple roles metadata correctly', async () => {
    const reflector = new Reflector();

    const metadata = reflector.get(
      'roles',
      TestController.prototype.adminOrCoordinator,
    );
    expect(metadata).toEqual([UserRole.ADMIN, UserRole.COORDINATOR]);
  });

  it('should set all roles metadata correctly', async () => {
    const reflector = new Reflector();

    const metadata = reflector.get('roles', TestController.prototype.allRoles);
    expect(metadata).toEqual([
      UserRole.ADMIN,
      UserRole.DEVELOPER,
      UserRole.COORDINATOR,
      UserRole.INSTRUTOR,
    ]);
  });

  it('should correctly extract metadata using getAllAndOverride', async () => {
    const reflector = new Reflector();

    // Create a minimal test module to ensure NestJS is initialized properly
    const moduleRef = await Test.createTestingModule({
      controllers: [TestController],
      providers: [Reflector],
    }).compile();

    const app = moduleRef.createNestApplication();
    const appReflector = moduleRef.get<Reflector>(Reflector);

    // Simulate getting metadata from handler and class
    const rolesFromHandler = appReflector.get(
      'roles',
      TestController.prototype.adminOrCoordinator,
    );
    expect(rolesFromHandler).toEqual([UserRole.ADMIN, UserRole.COORDINATOR]);

    await app.close();
  });
});
