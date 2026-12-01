import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  IUserRepository,
  InstructorDetailsResult,
  InstructorDirectoryFilters,
  InstructorDirectoryResult,
} from '../../core/ports/user-repository.port';
import { User } from '../../core/domain/user.entity';
import { UserRole } from '../../../permissions/core/domain/enums/user-role.enum';
import { EducationalLevel } from '../../core/domain/educational-level.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  async findById(userId: string): Promise<User | null> {
    const raw = await this.client.user.findUnique({
      where: { id: userId },
      include: {
        permissions: {
          include: { permission: true },
        },
        educationalLevel: true,
      },
    });
    if (!raw) return null;
    return this.toDomain(raw);
  }

  async updateUser(userId: string, data: Partial<User>): Promise<void> {
    const persistData: Prisma.UserUncheckedUpdateInput = {};

    if (data.email !== undefined) persistData.email = data.email;
    if (data.name !== undefined) persistData.name = data.name;
    if (data.socialName !== undefined) persistData.socialName = data.socialName;
    if (data.passwordHash !== undefined)
      persistData.passwordHash = data.passwordHash;
    if (data.isActive !== undefined) persistData.isActive = data.isActive;
    if (data.mustChangePassword !== undefined)
      persistData.mustChangePassword = data.mustChangePassword;
    if (data.phone !== undefined) persistData.phone = data.phone;
    if (data.personalInformationId !== undefined)
      persistData.personalInformationId = data.personalInformationId;
    if (data.educationalLevelId !== undefined)
      persistData.educationalLevelId = data.educationalLevelId;
    await this.client.user.update({
      where: { id: userId },
      data: persistData,
    });
  }
  async updatePassword(
    userId: string,
    passwordHash: string,
    mustChangePassword?: boolean,
  ): Promise<void> {
    await this.client.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        ...(typeof mustChangePassword === 'boolean'
          ? { mustChangePassword }
          : {}),
      },
    });
  }

  async updateRoles(userId: string, roles: UserRole[]): Promise<void> {
    // Delete all existing roles for the user
    await this.client.userPermission.deleteMany({
      where: { userId },
    });

    // If there are roles to assign, find the corresponding permissions and create relationships
    if (roles.length > 0) {
      const permissions = await this.client.permission.findMany({
        where: {
          module: { in: roles },
        },
      });

      if (permissions.length > 0) {
        await this.client.userPermission.createMany({
          data: permissions.map((p) => ({
            userId,
            permissionId: p.id,
          })),
        });
      }
    }
  }

  async deleteById(userId: string): Promise<void> {
    const rawUser = await this.client.user.findUnique({
      where: { id: userId },
      include: {
        personalInformation: {
          include: {
            address: true,
          },
        },
      },
    });

    if (!rawUser) {
      return;
    }

    const anonymizedEmail = `deleted+${rawUser.id}@futuroon.invalid`;

    await this.client.user.update({
      where: { id: userId },
      data: {
        email: anonymizedEmail,
        name: `Usuário removido (${rawUser.id.slice(0, 8)})`,
        socialName: null,
        phone: null,
        passwordHash: null,
        googleId: null,
        isActive: false,
        mustChangePassword: false,
      },
    });

    await this.client.userPermission.deleteMany({
      where: { userId },
    });

    const personalInformation = rawUser.personalInformation;
    if (!personalInformation) {
      return;
    }

    await this.client.personalInformation.update({
      where: { id: personalInformation.id },
      data: {
        cpf: `ANON-${rawUser.id.slice(0, 8)}-${Date.now()}`,
        birthDate: null,
        disability: null,
        genderIdentityId: null,
        sexualOrientationId: null,
        ethnicityId: null,
      },
    });

    if (!personalInformation.addressId) {
      return;
    }

    await this.client.address.update({
      where: { id: personalInformation.addressId },
      data: {
        zipCode: '00000000',
        street: 'ANONIMIZADO',
        number: 'S/N',
        complement: null,
        neighborhood: 'ANONIMIZADO',
        city: 'ANONIMIZADO',
        state: 'AN',
      },
    });
  }

  private toDomain(
    raw: Prisma.UserGetPayload<{
      include: {
        permissions: { include: { permission: true } };
        educationalLevel: true;
      };
    }>,
  ): User {
    const roles: UserRole[] =
      raw.permissions?.map((p) => p.permission.module as UserRole) ?? [];

    return new User({
      id: raw.id,
      email: raw.email,
      name: raw.name ?? '',
      socialName: raw.socialName ?? null,
      passwordHash: raw.passwordHash,
      googleId: raw.googleId,
      isActive: raw.isActive,
      mustChangePassword: Boolean(raw.mustChangePassword),
      roles: roles,
      personalInformationId: raw.personalInformationId,
      educationalLevelId: raw.educationalLevelId ?? null,
      educationalLevel: raw.educationalLevel
        ? new EducationalLevel({
            id: raw.educationalLevel.id,
            level: raw.educationalLevel.level,
          })
        : null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      phone: raw.phone ?? null,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const raw = await this.client.user.findUnique({
      where: { email },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
        educationalLevel: true,
      },
    });
    if (!raw) return null;
    return this.toDomain(raw);
  }

  async createInvite(
    email: string,
    name: string,
    socialName: string | null | undefined,
    passwordHash: string,
    roles: UserRole[],
    mustChangePassword = true,
  ): Promise<User> {
    const newUser = await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const permissions = await tx.permission.findMany({
          where: {
            module: { in: roles },
          },
        });

        const user = await tx.user.create({
          data: {
            email,
            name,
            socialName: socialName ?? null,
            passwordHash,
            isActive: true,
            mustChangePassword,
          },
        });

        if (permissions.length > 0) {
          await tx.userPermission.createMany({
            data: permissions.map((p) => ({
              userId: user.id,
              permissionId: p.id,
            })),
          });
        }

        const createdUser = await tx.user.findUniqueOrThrow({
          where: { id: user.id },
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
            educationalLevel: true,
          },
        });

        return createdUser;
      },
    );

    return this.toDomain(newUser);
  }

  async findAll(): Promise<User[]> {
    const users = await this.client.user.findMany({
      include: {
        permissions: {
          include: { permission: true },
        },
        educationalLevel: true,
      },
      orderBy: { name: 'asc' },
    });

    return users.map((u) => this.toDomain(u));
  }

  async findAllWithFilters(filters: {
    role?: UserRole;
    search?: string;
    status?: boolean;
  }): Promise<User[]> {
    const where: Prisma.UserWhereInput = {
      ...(filters.role
        ? {
            permissions: {
              some: {
                permission: {
                  module: filters.role,
                },
              },
            },
          }
        : {}),
      ...(filters.status !== undefined ? { isActive: filters.status } : {}),
      ...(filters.search
        ? {
            OR: [
              {
                name: {
                  contains: filters.search,
                  mode: 'insensitive',
                },
              },
              {
                email: {
                  contains: filters.search,
                  mode: 'insensitive',
                },
              },
              {
                phone: {
                  contains: filters.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const users = await this.client.user.findMany({
      where,
      include: {
        permissions: {
          include: { permission: true },
        },
        educationalLevel: true,
      },
      orderBy: { name: 'asc' },
    });

    return users.map((u) => this.toDomain(u));
  }

  async findPending(): Promise<User[]> {
    const users = await this.client.user.findMany({
      where: {
        mustChangePassword: true,
        isActive: true,
      },
      include: {
        permissions: {
          include: { permission: true },
        },
        educationalLevel: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((u) => this.toDomain(u));
  }

  async findByRole(role: UserRole): Promise<User[]> {
    const users = await this.client.user.findMany({
      where: {
        permissions: {
          some: {
            permission: {
              module: role,
            },
          },
        },
      },
      include: {
        permissions: {
          include: { permission: true },
        },
        educationalLevel: true,
      },
      orderBy: { name: 'asc' },
    });

    return users.map((u) => this.toDomain(u));
  }

  private instructorRoleWhere(): Prisma.UserWhereInput {
    return {
      permissions: {
        some: {
          permission: {
            module: UserRole.INSTRUTOR,
          },
        },
      },
    };
  }

  private instructorSearchWhere(search?: string): Prisma.UserWhereInput {
    if (!search) return {};

    return {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  async findInstructorDirectory(
    filters: InstructorDirectoryFilters,
  ): Promise<InstructorDirectoryResult> {
    const summaryWhere: Prisma.UserWhereInput = {
      ...this.instructorRoleWhere(),
      ...this.instructorSearchWhere(filters.search),
    };

    const where: Prisma.UserWhereInput = {
      ...summaryWhere,
      ...(filters.status !== undefined ? { isActive: filters.status } : {}),
    };

    const [rows, total, summaryTotal, summaryActive, summaryWithClasses] =
      await Promise.all([
        this.client.user.findMany({
          where,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            createdAt: true,
            classesInstructed: { select: { status: true } },
          },
          orderBy: { name: 'asc' },
          skip: filters.page * filters.pageSize,
          take: filters.pageSize,
        }),
        this.client.user.count({ where }),
        this.client.user.count({ where: summaryWhere }),
        this.client.user.count({ where: { ...summaryWhere, isActive: true } }),
        this.client.user.count({
          where: { ...summaryWhere, classesInstructed: { some: {} } },
        }),
      ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        name: row.name ?? '',
        email: row.email,
        phone: row.phone ?? null,
        isActive: row.isActive,
        createdAt: row.createdAt,
        classesCount: row.classesInstructed.length,
        activeClassesCount: row.classesInstructed.filter(
          (schoolClass) => schoolClass.status === 'EM_ANDAMENTO',
        ).length,
      })),
      total,
      summary: {
        total: summaryTotal,
        active: summaryActive,
        withClasses: summaryWithClasses,
      },
    };
  }

  async findInstructorDetails(
    userId: string,
  ): Promise<InstructorDetailsResult | null> {
    const raw = await this.client.user.findFirst({
      where: {
        id: userId,
        ...this.instructorRoleWhere(),
      },
      select: {
        id: true,
        name: true,
        socialName: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        personalInformation: {
          select: { cpf: true, birthDate: true },
        },
        classesInstructed: {
          select: {
            id: true,
            code: true,
            status: true,
            startDate: true,
            endDate: true,
            syllabus: { select: { title: true } },
          },
          orderBy: { startDate: 'desc' },
        },
      },
    });

    if (!raw) return null;

    return {
      id: raw.id,
      name: raw.name ?? '',
      socialName: raw.socialName ?? null,
      email: raw.email,
      phone: raw.phone ?? null,
      isActive: raw.isActive,
      createdAt: raw.createdAt,
      cpf: raw.personalInformation?.cpf ?? null,
      birthDate: raw.personalInformation?.birthDate ?? null,
      classes: raw.classesInstructed.map((schoolClass) => ({
        id: schoolClass.id,
        code: schoolClass.code,
        status: schoolClass.status,
        startDate: schoolClass.startDate,
        endDate: schoolClass.endDate,
        syllabusTitle: schoolClass.syllabus.title,
      })),
    };
  }
}
