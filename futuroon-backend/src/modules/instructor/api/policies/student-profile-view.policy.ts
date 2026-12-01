import { Injectable } from '@nestjs/common';
import type { UserPayload } from '@/modules/auth/infra/strategies/jwt.strategy';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';
import { StudentAcademicProfileResult } from '../../core/ports/instructor-repository.port';
import {
  StudentCoordinatorResponseDto,
  StudentInstructorResponseDto,
} from '../dtos/student-academic-profile-response.dto';

@Injectable()
export class StudentProfileViewPolicy {
  resolveResponse(
    result: StudentAcademicProfileResult,
    user: UserPayload,
  ): StudentInstructorResponseDto | StudentCoordinatorResponseDto {
    const isPrivilegedView =
      user.roles.includes(UserRole.ADMIN) ||
      user.roles.includes(UserRole.COORDINATOR);

    if (isPrivilegedView) {
      return StudentCoordinatorResponseDto.fromResult(result);
    }

    return StudentInstructorResponseDto.fromResult(result);
  }
}
