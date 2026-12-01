import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  CreateVolunteerInput,
  CreatedVolunteerResult,
  IVolunteerRepository,
  VolunteerListFilters,
  VolunteerListItem,
  VolunteerListResult,
  VolunteerStatus,
  VOLUNTEER_PERMISSION_MODULES,
} from '../../core/ports/volunteer-repository.port';

type VolunteerUserRaw = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: Date;
  volunteerProfile: {
    areaOfInterest: string;
    status: string;
    source: string | null;
    hasExperience: boolean;
  } | null;
};

@Injectable()
export class PrismaVolunteerRepository implements IVolunteerRepository {
  constructor(private readonly prisma: PrismaService) {}

  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private mapVolunteer(raw: VolunteerUserRaw): VolunteerListItem {
    return {
      userId: raw.id,
      name: raw.name ?? '',
      email: raw.email,
      phone: raw.phone,
      areaOfInterest: raw.volunteerProfile?.areaOfInterest ?? '',
      status: (raw.volunteerProfile?.status ?? 'NOVO') as VolunteerStatus,
      source: raw.volunteerProfile?.source,
      hasExperience: raw.volunteerProfile?.hasExperience ?? false,
      createdAt: raw.createdAt,
    };
  }

  async createPublicVolunteer(
    input: CreateVolunteerInput,
  ): Promise<CreatedVolunteerResult> {
    const permission =
      (await this.client.permission.findFirst({
        where: {
          module: {
            in: [...VOLUNTEER_PERMISSION_MODULES],
          },
        },
      })) ??
      (await this.client.permission.create({
        data: {
          module: VOLUNTEER_PERMISSION_MODULES[0],
          description: 'Voluntário do programa acadêmico',
        },
      }));

    const address = await this.client.address.create({
      data: {
        zipCode: input.personalInformation.address.zipCode,
        street: input.personalInformation.address.street,
        number: input.personalInformation.address.number,
        complement: input.personalInformation.address.complement,
        neighborhood: input.personalInformation.address.neighborhood,
        city: input.personalInformation.address.city,
        state: input.personalInformation.address.state,
      },
    });

    const personalInformation = await this.client.personalInformation.create({
      data: {
        cpf: input.personalInformation.cpf ?? `VOL-${randomUUID()}`,
        birthDate: input.personalInformation.birthDate
          ? new Date(input.personalInformation.birthDate)
          : null,
        genderIdentityId: input.personalInformation.genderIdentityId,
        ethnicityId: input.personalInformation.ethnicityId,
        addressId: address.id,
      },
    });

    const user = await this.client.user.create({
      data: {
        email: input.personalInformation.email,
        name: input.personalInformation.name,
        phone: input.personalInformation.phone,
        personalInformationId: personalInformation.id,
        isActive: true,
      },
    });

    await this.client.userPermission.create({
      data: {
        userId: user.id,
        permissionId: permission.id,
      },
    });

    const profile = await this.client.volunteerProfile.create({
      data: {
        userId: user.id,
        areaOfInterest: input.volunteerProfile.areaOfInterest,
        motivation: input.volunteerProfile.motivation,
        skills: input.volunteerProfile.skills,
        availability: input.volunteerProfile.availability,
        hasExperience: input.volunteerProfile.hasExperience,
        source: input.volunteerProfile.source,
      },
    });

    return {
      userId: user.id,
      volunteerProfileId: profile.id,
      status: profile.status as VolunteerStatus,
    };
  }

  async listVolunteers(
    filters: VolunteerListFilters,
  ): Promise<VolunteerListResult> {
    const where: Prisma.UserWhereInput = {
      permissions: {
        some: {
          permission: {
            module: {
              in: [...VOLUNTEER_PERMISSION_MODULES],
            },
          },
        },
      },
      volunteerProfile: {
        isNot: null,
      },
      ...(filters.status
        ? {
            volunteerProfile: {
              is: {
                status: filters.status,
              },
            },
          }
        : {}),
      ...(filters.areaOfInterest
        ? {
            volunteerProfile: {
              is: {
                ...(filters.status ? { status: filters.status } : {}),
                areaOfInterest: {
                  contains: filters.areaOfInterest,
                  mode: 'insensitive',
                },
              },
            },
          }
        : {}),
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

    const [data, total] = await this.client.$transaction([
      this.client.user.findMany({
        where,
        include: {
          volunteerProfile: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: filters.page * filters.pageSize,
        take: filters.pageSize,
      }),
      this.client.user.count({ where }),
    ]);

    return {
      data: data.map((item) => this.mapVolunteer(item as VolunteerUserRaw)),
      total,
    };
  }

  async updateVolunteerStatus(
    userId: string,
    status: VolunteerStatus,
  ): Promise<VolunteerListItem | null> {
    const volunteerUser = await this.client.user.findFirst({
      where: {
        id: userId,
        permissions: {
          some: {
            permission: {
              module: {
                in: [...VOLUNTEER_PERMISSION_MODULES],
              },
            },
          },
        },
        volunteerProfile: {
          isNot: null,
        },
      },
      include: {
        volunteerProfile: true,
      },
    });

    if (!volunteerUser?.volunteerProfile) {
      return null;
    }

    await this.client.volunteerProfile.update({
      where: {
        userId,
      },
      data: {
        status,
      },
    });

    const updated = await this.client.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        volunteerProfile: true,
      },
    });

    if (!updated) {
      return null;
    }

    return this.mapVolunteer(updated as VolunteerUserRaw);
  }
}
