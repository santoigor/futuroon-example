import {
  ConflictException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CreatePublicVolunteerService } from './create-public-volunteer.service';
import {
  CreateVolunteerInput,
  IVolunteerRepository,
} from '../ports/volunteer-repository.port';

describe('CreatePublicVolunteerService', () => {
  const repoMock: jest.Mocked<IVolunteerRepository> = {
    createPublicVolunteer: jest.fn(),
    listVolunteers: jest.fn(),
    updateVolunteerStatus: jest.fn(),
  };

  const service = new CreatePublicVolunteerService(repoMock);

  const input: CreateVolunteerInput = {
    personalInformation: {
      name: 'Maria',
      email: 'maria@teste.com',
      phone: '21999999999',
      address: {
        zipCode: '24000000',
        street: 'Rua A',
        number: '10',
        neighborhood: 'Centro',
        city: 'Niterói',
        state: 'RJ',
      },
    },
    volunteerProfile: {
      areaOfInterest: 'Apoio',
      motivation: 'Contribuir',
      skills: 'Comunicação',
      availability: 'Noite',
      hasExperience: true,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve criar voluntário com sucesso', async () => {
    repoMock.createPublicVolunteer.mockResolvedValue({
      userId: 'user-1',
      volunteerProfileId: 'profile-1',
      status: 'NOVO',
    });

    const result = await service.execute(input);

    expect(result.userId).toBe('user-1');
    expect(repoMock.createPublicVolunteer).toHaveBeenCalledWith(input);
  });

  it('deve converter erro P2002 para ConflictException', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('duplicado', {
      code: 'P2002',
      clientVersion: 'test',
    });

    repoMock.createPublicVolunteer.mockRejectedValue(prismaError);

    await expect(service.execute(input)).rejects.toThrow(ConflictException);
  });

  it('deve converter erro Prisma conhecido para UnprocessableEntityException', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('erro', {
      code: 'P2003',
      clientVersion: 'test',
    });

    repoMock.createPublicVolunteer.mockRejectedValue(prismaError);

    await expect(service.execute(input)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});
