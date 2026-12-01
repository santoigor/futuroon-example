import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

/**
 * Roles that coordinators are allowed to see when listing users.
 * Keep strings here because some permissions in the DB are stored as module names
 * that are not present in the `UserRole` enum (e.g. VOLUNTEER, STUDENT).
 */
export const COORDINATOR_VISIBLE_ROLES = new Set<string>([
  UserRole.INSTRUTOR,
  'VOLUNTEER',
  'STUDENT',
]);

/**
 * Determines if a requester should be treated as a coordinator for filtering
 * purposes. IMPORTANT: Admins must NOT be treated as coordinators (they are
 * privileged and must not be limited by coordinator rules).
 */
export function isCoordinatorRole(requesterRoles?: string[]): boolean {
  if (!requesterRoles) return false;
  return (
    requesterRoles.includes(UserRole.COORDINATOR) &&
    !requesterRoles.includes(UserRole.ADMIN)
  );
}

/**
 * Determines whether a target user can be viewed by a coordinator. If the
 * target user contains ADMIN among their roles, coordinators must NOT view
 * them, regardless of other roles.
 */
export function canCoordinatorViewRoles(userRoles?: string[]): boolean {
  if (!userRoles) return false;
  if (userRoles.includes(UserRole.ADMIN)) return false;
  return userRoles.some((r) => COORDINATOR_VISIBLE_ROLES.has(r));
}

export default {
  isCoordinatorRole,
  canCoordinatorViewRoles,
  COORDINATOR_VISIBLE_ROLES,
};
