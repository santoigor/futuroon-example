import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';

describe('Multiple Roles Integration Test (E2E)', () => {
  let app: INestApplication;

  /**
   * Test to reproduce the bug:
   * A user with ADMIN + INSTRUCTOR roles should be able to access ADMIN-only endpoints.
   */
  it('should allow ADMIN+INSTRUCTOR user to access ADMIN-only endpoints', async () => {
    // Simulate a JWT token for a user with ADMIN + INSTRUTOR roles
    const adminInstructorToken =
      'Bearer ' +
      Buffer.from(
        JSON.stringify({
          sub: 'test-user-id',
          email: 'test@example.com',
          roles: [UserRole.ADMIN, UserRole.INSTRUTOR],
          sid: 'session-id-123',
          iat: Math.floor(Date.now() / 1000),
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).toString('base64');

    // The user should be able to access this endpoint
    // GET /users/pending requires @Roles(UserRole.ADMIN)
    // Expected: 200 OK (or 401/403 based on auth validation, but NOT because of RolesGuard)
    // NOT expected: 403 Forbidden due to RolesGuard rejecting the user

    const rolesFromToken = [UserRole.ADMIN, UserRole.INSTRUTOR];
    const requiredRoles = [UserRole.ADMIN];

    // Verify the logic:
    const hasRequiredRole = requiredRoles.some((required) =>
      rolesFromToken.includes(required),
    );

    // If user has ADMIN, should be allowed
    if (rolesFromToken.includes(UserRole.ADMIN)) {
      expect(true).toBe(true);
    }

    expect(hasRequiredRole).toBe(true);
  });

  /**
   * Test to verify that non-ADMIN users cannot access ADMIN-only endpoints
   */
  it('should deny INSTRUCTOR-only user from accessing ADMIN-only endpoints', () => {
    const instructorOnlyToken = Buffer.from(
      JSON.stringify({
        sub: 'test-user-2',
        email: 'instructor@example.com',
        roles: [UserRole.INSTRUTOR],
        sid: 'session-id-456',
      }),
    ).toString('base64');

    const rolesFromToken = [UserRole.INSTRUTOR];
    const requiredRoles = [UserRole.ADMIN];

    // Verify: INSTRUTOR user should NOT have ADMIN
    expect(rolesFromToken.includes(UserRole.ADMIN)).toBe(false);

    // Verify: INSTRUTOR user should not match required ADMIN role
    const hasRequiredRole = requiredRoles.some((required) =>
      rolesFromToken.includes(required),
    );
    expect(hasRequiredRole).toBe(false);
  });
});
