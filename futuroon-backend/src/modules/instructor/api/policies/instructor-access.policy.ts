import { Injectable } from '@nestjs/common';
import type { UserPayload } from '@/modules/auth/infra/strategies/jwt.strategy';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { GetInstructorClassDetailsService } from '../../core/application/get-instructor-class-details.service';

@Injectable()
export class InstructorAccessPolicy {
  constructor(
    private readonly getInstructorClassDetailsService: GetInstructorClassDetailsService,
  ) {}

  resolveScopedInstructorId(user: UserPayload): string | undefined {
    if (
      user.roles.includes(UserRole.ADMIN) ||
      user.roles.includes(UserRole.COORDINATOR)
    ) {
      return undefined;
    }

    return user.id;
  }

  async ensureClassAccess(classId: string, user: UserPayload): Promise<void> {
    if (
      user.roles.includes(UserRole.ADMIN) ||
      user.roles.includes(UserRole.COORDINATOR)
    ) {
      return;
    }

    await this.getInstructorClassDetailsService.execute({
      classId,
      instructorId: user.id,
    });
  }
}
