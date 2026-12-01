import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context
      .switchToHttp()
      .getRequest<
        Request & { user?: { id?: string; email?: string; roles?: UserRole[] } }
      >();
    const { user } = request;

    // Validação de segurança: se o usuário não tiver roles no token, nega.
    if (!user || !user.roles || !Array.isArray(user.roles)) {
      return false;
    }

    if (user.roles.includes(UserRole.ADMIN)) {
      return true;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return !user.roles.includes(UserRole.DEVELOPER);
    }

    const match = requiredRoles.some((required) =>
      user.roles!.includes(required),
    );

    return match;
  }
}
