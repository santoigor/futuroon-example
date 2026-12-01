import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infra/database/prisma.service';
import { PrismaContext } from '@/shared/infra/database/prisma-context';
import {
  IStudentRepository,
  FindAllOptions,
  FindAllResult,
  StudentLookupResult,
} from '../../core/ports/student-repository.port';
import { Student } from '../../core/domain/student.entity';
import { StudentStatus } from '../../core/domain/student-status.enum';
import { SubmittedDocuments } from '../../core/domain/submitted-documents.entity';
import { Contact } from '../../core/domain/contact.entity';
import { PersonalInformation } from '../../../users/core/domain/personal-information.entity';
import { Address } from '../../../users/core/domain/address.entity';
import { EthnicRacial } from '../../../users/core/domain/ethnic-racial.entity';
import { GenderIdentity } from '../../../users/core/domain/gender-identity.entity';
import { SexualOrientation } from '../../../users/core/domain/sexual-orientation.entity';
import { EducationalLevel } from '../../../users/core/domain/educational-level.entity';

type StudentPayload = Prisma.StudentGetPayload<{
  include: {
    submittedDocuments: true;
    contacts: { include: { contact: true } };
    personalInformation: {
      include: {
        address: true;
        ethnicity: true;
        genderIdentity: true;
        sexualOrientation: true;
      };
    };
    educationalLevel: true;
  };
}>;

@Injectable()
export class PrismaStudentRepository implements IStudentRepository {
  constructor(private readonly prisma: PrismaService) {}
  async findByCpf(cpf: string): Promise<Student | null> {
    const raw = await this.prisma.student.findFirst({
      where: {
        personalInformation: {
          cpf: cpf,
        },
      },
      include: {
        submittedDocuments: true,
        contacts: { include: { contact: true } },
        personalInformation: {
          include: {
            address: true,
            ethnicity: true,
            genderIdentity: true,
            sexualOrientation: true,
          },
        },
        educationalLevel: true,
      },
    });

    return raw ? this.map(raw as StudentPayload) : null;
  }

  // Context-aware Client
  private get client() {
    return PrismaContext.getClient() || this.prisma;
  }

  private map(raw: StudentPayload): Student {
    const student = new Student({
      id: raw.id,
      name: raw.name ? raw.name : undefined,
      socialName: raw.socialName ? raw.socialName : undefined,
      phone: raw.phone ? raw.phone : undefined,
      email: raw.email ? raw.email : undefined,
      status: raw.status as StudentStatus,
      allergies: raw.allergies ? raw.allergies : undefined,
      educationalLevelId: raw.educationalLevelId ?? undefined,
      courseOfInterestId: raw.courseOfInterestId
        ? BigInt(raw.courseOfInterestId)
        : undefined,
      submittedDocumentsId: raw.submittedDocumentsId
        ? BigInt(raw.submittedDocumentsId)
        : undefined,
      personalInformationId: raw.personalInformationId
        ? raw.personalInformationId
        : undefined,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });

    if (raw.educationalLevel) {
      student.educationalLevel = new EducationalLevel({
        id: raw.educationalLevel.id,
        level: raw.educationalLevel.level,
      });
    }

    if (raw.submittedDocuments) {
      student.submittedDocuments = new SubmittedDocuments({
        id: BigInt(raw.submittedDocuments.id),
        identityCard: raw.submittedDocuments.identityCard,
        proofOfResidence: raw.submittedDocuments.proofOfResidence,
        proofOfSchooling: raw.submittedDocuments.proofOfSchooling,
        other: raw.submittedDocuments.other
          ? raw.submittedDocuments.other
          : undefined,
      });
    }

    if (raw.contacts && raw.contacts.length > 0) {
      student.contacts = raw.contacts.map(
        (c) =>
          new Contact({
            id: BigInt(c.contact.id),
            name: c.contact.name,
            relationship: c.contact.relationship
              ? c.contact.relationship
              : undefined,
            phone: c.contact.phone ? c.contact.phone : undefined,
            type: c.contact.type ? c.contact.type : undefined,
          }),
      );
    }

    if (raw.personalInformation) {
      student.personalInformation = new PersonalInformation({
        id: raw.personalInformation.id,
        cpf: raw.personalInformation.cpf,
        birthDate: raw.personalInformation.birthDate
          ? raw.personalInformation.birthDate
          : undefined,
        disability: raw.personalInformation.disability
          ? raw.personalInformation.disability
          : undefined,
        ethnicityId: raw.personalInformation.ethnicityId
          ? raw.personalInformation.ethnicityId
          : undefined,
        genderIdentityId: raw.personalInformation.genderIdentityId
          ? raw.personalInformation.genderIdentityId
          : undefined,
        sexualOrientationId: raw.personalInformation.sexualOrientationId
          ? raw.personalInformation.sexualOrientationId
          : undefined,
        addressId: raw.personalInformation.addressId
          ? raw.personalInformation.addressId
          : undefined,

        address: raw.personalInformation.address
          ? new Address({
              id: raw.personalInformation.address.id,
              zipCode: raw.personalInformation.address.zipCode,
              street: raw.personalInformation.address.street,
              number: raw.personalInformation.address.number,
              complement: raw.personalInformation.address.complement,
              neighborhood: raw.personalInformation.address.neighborhood,
              city: raw.personalInformation.address.city,
              state: raw.personalInformation.address.state,
            })
          : null,

        ethnicity: raw.personalInformation.ethnicity
          ? new EthnicRacial({
              id: raw.personalInformation.ethnicity.id,
              name: raw.personalInformation.ethnicity.name,
              ethnicity: raw.personalInformation.ethnicity.ethnicity,
            })
          : null,

        genderIdentity: raw.personalInformation.genderIdentity
          ? new GenderIdentity({
              id: raw.personalInformation.genderIdentity.id,
              name: raw.personalInformation.genderIdentity.name,
            })
          : null,

        sexualOrientation: raw.personalInformation.sexualOrientation
          ? new SexualOrientation({
              id: raw.personalInformation.sexualOrientation.id,
              name: raw.personalInformation.sexualOrientation.name,
            })
          : null,
      });
    }

    return student;
  }

  async create(student: Student): Promise<Student> {
    const data: Prisma.StudentUncheckedCreateInput = {
      name: student.name,
      socialName: student.socialName ?? null,
      phone: student.phone,
      email: student.email,
      status: student.status,
      courseOfInterestId: student.courseOfInterestId ?? null,
      allergies: student.allergies,
      educationalLevelId: student.educationalLevelId ?? null,
    };

    if (student.contacts && student.contacts.length > 0) {
      data.contacts = {
        create: student.contacts.map((c) => ({
          contact: {
            create: {
              name: c.name,
              relationship: c.relationship,
              phone: c.phone,
              type: c.type,
            },
          },
        })),
      };
    }

    const created = await this.prisma.student.create({
      data,
      include: {
        submittedDocuments: true,
        contacts: {
          include: { contact: true },
        },
        educationalLevel: true,
      },
    });

    return this.map(created as unknown as StudentPayload);
  }

  async update(student: Student): Promise<Student> {
    const data: Prisma.StudentUncheckedUpdateInput = {
      name: student.name,
      socialName: student.socialName ?? null,
      email: student.email,
      phone: student.phone,
      status: student.status,
      allergies: student.allergies,
      personalInformationId: student.personalInformationId,
    };

    if (student.courseOfInterestId !== undefined) {
      data.courseOfInterestId = student.courseOfInterestId;
    }

    if (student.educationalLevelId !== undefined) {
      data.educationalLevelId = student.educationalLevelId;
    }

    if (student.submittedDocumentsId) {
      data.submittedDocumentsId = student.submittedDocumentsId;
    }

    if (student.submittedDocuments) {
      const docData: Prisma.SubmittedDocumentsCreateInput = {
        identityCard: student.submittedDocuments.identityCard,
        proofOfResidence: student.submittedDocuments.proofOfResidence,
        proofOfSchooling: student.submittedDocuments.proofOfSchooling,
        other: student.submittedDocuments.other,
      };

      if (student.submittedDocumentsId) {
        await this.client.submittedDocuments.update({
          where: { id: student.submittedDocumentsId },
          data: docData,
        });
      } else {
        const newDoc = await this.client.submittedDocuments.create({
          data: docData,
        });
        // Use id field for unchecked input
        data.submittedDocumentsId = newDoc.id;
      }
    }

    if (student.contacts) {
      // 1. Get current IDs linked to this student
      const currentLinks = await this.client.studentContact.findMany({
        where: { studentId: student.id! },
        select: { contactId: true },
      });
      const currentIds = currentLinks.map((l) => l.contactId);

      // 2. Identify incoming IDs
      const incomingIds = student.contacts
        .map((c) => c.id)
        .filter((id): id is bigint => id !== undefined);

      // 3. Unlink contacts that are not in the new list
      const toUnlink = currentIds.filter((id) => !incomingIds.includes(id));
      if (toUnlink.length > 0) {
        await this.client.studentContact.deleteMany({
          where: {
            studentId: student.id!,
            contactId: { in: toUnlink },
          },
        });
      }

      // 3b. Link incoming contacts that are not linked yet
      const toLink = incomingIds.filter((id) => !currentIds.includes(id));
      if (toLink.length > 0) {
        await this.client.studentContact.createMany({
          data: toLink.map((contactId) => ({
            studentId: student.id!,
            contactId,
          })),
          skipDuplicates: true,
        });
      }

      // 4. Update or Create
      for (const contact of student.contacts) {
        if (contact.id) {
          // Update existing contact
          await this.client.contact.update({
            where: { id: contact.id },
            data: {
              name: contact.name,
              relationship: contact.relationship,
              phone: contact.phone,
              type: contact.type,
            },
          });
          // Link is ensured via createMany above
        } else {
          // Create new contact and link
          const newContact = await this.client.contact.create({
            data: {
              name: contact.name,
              relationship: contact.relationship,
              phone: contact.phone,
              type: contact.type,
            },
          });

          await this.client.studentContact.create({
            data: {
              studentId: student.id!,
              contactId: newContact.id,
            },
          });
        }
      }
    }

    const updated = await this.client.student.update({
      where: { id: student.id! },
      data,
      include: {
        submittedDocuments: true,
        contacts: {
          include: { contact: true },
        },
        educationalLevel: true,
      },
    });

    return this.map(updated as unknown as StudentPayload);
  }

  async findById(id: string): Promise<Student | null> {
    const raw = await this.prisma.student.findUnique({
      where: { id },
      include: {
        submittedDocuments: true,
        contacts: {
          include: { contact: true },
        },
        personalInformation: {
          include: {
            address: true,
            ethnicity: true,
            genderIdentity: true,
            sexualOrientation: true,
          },
        },
        educationalLevel: true,
      },
    });
    if (!raw) return null;
    return raw ? this.map(raw) : null;
  }

  async findByEmail(email: string): Promise<Student | null> {
    const raw = await this.prisma.student.findFirst({
      where: { email },
      include: {
        submittedDocuments: true,
        contacts: {
          include: { contact: true },
        },
        educationalLevel: true,
      },
    });
    if (!raw) return null;
    return this.map(raw as unknown as StudentPayload);
  }

  async findAllLookup(): Promise<StudentLookupResult[]> {
    const rows = await this.client.student.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return rows
      .filter((row): row is { id: string; name: string } => row.name !== null)
      .map((row) => ({
        id: row.id,
        name: row.name,
      }));
  }

  private buildCpfSearchVariants(search: string): string[] {
    const digits = search.replace(/\D/g, '');

    if (!digits) {
      return [search];
    }

    const masked = digits
      .slice(0, 11)
      .split('')
      .reduce((acc, digit, index) => {
        if (index === 3 || index === 6) return `${acc}.${digit}`;
        if (index === 9) return `${acc}-${digit}`;
        return acc + digit;
      }, '');

    return [...new Set([search, digits, masked])];
  }

  async findAll(options: FindAllOptions): Promise<FindAllResult> {
    const where: Prisma.StudentWhereInput = {};

    if (options.status) {
      where.status = options.status;
    }

    const search = options.search?.trim();

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        {
          personalInformation: {
            is: {
              OR: this.buildCpfSearchVariants(search).map((variant) => ({
                cpf: { contains: variant },
              })),
            },
          },
        },
      ];
    }

    // Build orderBy based on the orderBy field
    const orderByMap: Record<string, Prisma.StudentOrderByWithRelationInput> = {
      name: { name: options.order },
      status: { status: options.order },
      createdAt: { createdAt: options.order },
      updatedAt: { updatedAt: options.order },
    };

    const orderBy = orderByMap[options.orderBy] || {
      createdAt: options.order,
    };

    const skip = options.page * options.pageSize;
    const take = options.pageSize;

    const [data, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        orderBy,
        skip,
        take,
        include: {
          submittedDocuments: true,
          contacts: {
            include: { contact: true },
          },
          personalInformation: {
            include: {
              address: true,
              ethnicity: true,
              genderIdentity: true,
              sexualOrientation: true,
            },
          },
          educationalLevel: true,
        },
      }),
      this.prisma.student.count({ where }),
    ]);

    return {
      data: data.map((raw) => this.map(raw as StudentPayload)),
      total,
    };
  }
}
