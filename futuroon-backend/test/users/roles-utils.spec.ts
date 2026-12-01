import {
  isCoordinatorRole,
  canCoordinatorViewRoles,
  COORDINATOR_VISIBLE_ROLES,
} from '@/modules/users/core/utils/roles.utils';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

describe('roles.utils', () => {
  it('treats admin as not coordinator even if coordinator present', () => {
    const roles = [UserRole.ADMIN, UserRole.COORDINATOR];
    expect(isCoordinatorRole(roles)).toBe(false);
  });

  it('recognizes coordinator when only coordinator present', () => {
    const roles = [UserRole.COORDINATOR];
    expect(isCoordinatorRole(roles)).toBe(true);
  });

  it('canCoordinatorView returns false for target admin', () => {
    const target = [UserRole.ADMIN];
    expect(canCoordinatorViewRoles(target)).toBe(false);
  });

  it('canCoordinatorView returns true when target has visible role', () => {
    const target = [UserRole.INSTRUTOR];
    expect(canCoordinatorViewRoles(target)).toBe(true);
  });

  it('COORDINATOR_VISIBLE_ROLES contains expected roles', () => {
    expect(COORDINATOR_VISIBLE_ROLES.has(UserRole.INSTRUTOR)).toBe(true);
  });
});
