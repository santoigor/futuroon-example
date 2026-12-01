import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { UpdateUserRolesDto } from '../../src/modules/users/api/dtos/update-user-roles.dto';
import { UserRole } from '../../src/modules/permissions/core/domain/enums/user-role.enum';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

describe('UpdateUserRolesDto Validation', () => {
  it('should validate correct dto', async () => {
    const dto = plainToInstance(UpdateUserRolesDto, {
      roles: [UserRole.COORDINATOR, UserRole.INSTRUTOR],
    });

    const errors = await validate(dto);
    console.log('Errors:', errors);
    expect(errors).toHaveLength(0);
  });

  it('should validate with string values', async () => {
    const dto = plainToInstance(UpdateUserRolesDto, {
      roles: ['COORDINATOR', 'INSTRUTOR'],
    });

    const errors = await validate(dto);
    console.log('String errors:', errors);
    errors.forEach((e) => console.log(JSON.stringify(e, null, 2)));
  });

  it('should check enum values', () => {
    console.log('UserRole.COORDINATOR:', UserRole.COORDINATOR);
    console.log('UserRole.INSTRUTOR:', UserRole.INSTRUTOR);
    console.log('Object.values(UserRole):', Object.values(UserRole));
  });
});
