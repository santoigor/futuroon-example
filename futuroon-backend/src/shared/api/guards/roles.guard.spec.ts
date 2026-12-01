import { Reflector } from '@nestjs/core';
import { ExecutionContext } from '@nestjs/common';
import { RolesGuard } from './roles.guard';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

describe('RolesGuard', () => {
  const createContext = (roles?: UserRole[]): ExecutionContext => {
    const request = {
      user: roles ? { roles } : undefined,
    };

    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      getHandler: () => ({}),
      getClass: () => class TestClass {},
    } as unknown as ExecutionContext;
  };

  it('permite ADMIN mesmo sem @Roles explícito', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(undefined),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(createContext([UserRole.ADMIN]));

    expect(canActivate).toBe(true);
  });

  it('nega DEVELOPER por padrão quando não há @Roles', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(undefined),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(createContext([UserRole.DEVELOPER]));

    expect(canActivate).toBe(false);
  });

  it('permite usuário com role requerida', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.COORDINATOR]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(
      createContext([UserRole.COORDINATOR]),
    );

    expect(canActivate).toBe(true);
  });

  it('nega usuário sem role requerida', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.HUMAN_RESOURCES]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(
      createContext([UserRole.COORDINATOR]),
    );

    expect(canActivate).toBe(false);
  });

  it('permite usuário ADMIN+COORDINATOR acessar endpoint que requer ADMIN', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.ADMIN]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(
      createContext([UserRole.ADMIN, UserRole.COORDINATOR]),
    );

    expect(canActivate).toBe(true);
  });

  it('permite usuário ADMIN+INSTRUTOR acessar endpoint que requer ADMIN', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([UserRole.ADMIN]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(
      createContext([UserRole.ADMIN, UserRole.INSTRUTOR]),
    );

    expect(canActivate).toBe(true);
  });

  it('permite usuário com ADMIN acessar endpoint requerendo ADMIN ou COORDINATOR', () => {
    const reflector = {
      getAllAndOverride: jest
        .fn()
        .mockReturnValue([UserRole.ADMIN, UserRole.COORDINATOR]),
    } as unknown as Reflector;

    const guard = new RolesGuard(reflector);

    const canActivate = guard.canActivate(
      createContext([UserRole.ADMIN, UserRole.INSTRUTOR]),
    );

    expect(canActivate).toBe(true);
  });
});
