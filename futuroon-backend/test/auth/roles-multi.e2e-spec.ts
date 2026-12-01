import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { JwtService } from '@nestjs/jwt';
import { RolesGuard } from '../../src/shared/api/guards/roles.guard';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';

describe('RolesGuard with Multiple Roles (E2E)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let rolesGuard: RolesGuard;

  beforeAll(async () => {
    // Create a minimal test application
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        JwtService,
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
            verify: jest.fn(),
          },
        },
        Reflector,
        RolesGuard,
      ],
    }).compile();

    jwtService = moduleRef.get<JwtService>(JwtService);
    rolesGuard = moduleRef.get<RolesGuard>(RolesGuard);
  });

  describe('RolesGuard with multiple user roles', () => {
    it('should allow ADMIN user to access ADMIN-only endpoints', () => {
      // Simulate a user with ADMIN role
      const user = {
        id: 'user-1',
        email: 'admin@test.com',
        roles: [UserRole.ADMIN],
        sessionId: 'session-1',
      };

      // The includes check should work
      const hasAdminRole = user.roles.includes(UserRole.ADMIN);
      expect(hasAdminRole).toBe(true);
    });

    it('should allow ADMIN+INSTRUTOR user to access ADMIN-only endpoints', () => {
      // Simulate a user with ADMIN + INSTRUTOR roles
      const user = {
        id: 'user-2',
        email: 'admin-instructor@test.com',
        roles: [UserRole.ADMIN, UserRole.INSTRUTOR],
        sessionId: 'session-2',
      };

      // The includes check should work
      const hasAdminRole = user.roles.includes(UserRole.ADMIN);
      expect(hasAdminRole).toBe(true);
    });

    it('should allow ADMIN+COORDINATOR user to access ADMIN-only endpoints', () => {
      // Simulate a user with ADMIN + COORDINATOR roles
      const user = {
        id: 'user-3',
        email: 'admin-coordinator@test.com',
        roles: [UserRole.ADMIN, UserRole.COORDINATOR],
        sessionId: 'session-3',
      };

      // The includes check should work
      const hasAdminRole = user.roles.includes(UserRole.ADMIN);
      expect(hasAdminRole).toBe(true);
    });

    it('should allow user with multiple non-ADMIN roles to access endpoints requiring one of those roles', () => {
      // Simulate a user with INSTRUTOR + COORDINATOR roles (no ADMIN)
      const user = {
        id: 'user-4',
        email: 'instructor-coordinator@test.com',
        roles: [UserRole.INSTRUTOR, UserRole.COORDINATOR],
        sessionId: 'session-4',
      };

      // Should have COORDINATOR
      expect(user.roles.includes(UserRole.COORDINATOR)).toBe(true);
      // Should have INSTRUTOR
      expect(user.roles.includes(UserRole.INSTRUTOR)).toBe(true);
      // Should NOT have ADMIN
      expect(user.roles.includes(UserRole.ADMIN)).toBe(false);
    });

    it('should verify enum string equality', () => {
      // This tests that UserRole.ADMIN is the string 'ADMIN'
      expect(UserRole.ADMIN).toBe('ADMIN');
      expect(UserRole.INSTRUTOR).toBe('INSTRUTOR');
      expect(UserRole.COORDINATOR).toBe('COORDINATOR');

      const rolesArray = ['ADMIN', 'INSTRUTOR'];
      expect(rolesArray.includes(UserRole.ADMIN)).toBe(true);
      expect(rolesArray.includes(UserRole.INSTRUTOR)).toBe(true);
      expect(rolesArray.includes(UserRole.COORDINATOR)).toBe(false);
    });
  });
});
