import { NotFoundException } from '@nestjs/common';
import { UpdateVolunteerStatusService } from './update-volunteer-status.service';
import { IVolunteerRepository } from '../ports/volunteer-repository.port';

describe('UpdateVolunteerStatusService', () => {
  const repoMock: jest.Mocked<IVolunteerRepository> = {
    createPublicVolunteer: jest.fn(),
    listVolunteers: jest.fn(),
    updateVolunteerStatus: jest.fn(),
  };

  const service = new UpdateVolunteerStatusService(repoMock);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve atualizar status do voluntário', async () => {
    repoMock.updateVolunteerStatus.mockResolvedValue({
      userId: 'user-1',
      name: 'Maria',
      email: 'maria@teste.com',
      phone: null,
      areaOfInterest: 'Apoio',
      status: 'CONTATADO',
      source: 'Indicação',
      hasExperience: true,
      createdAt: new Date(),
    });

    const result = await service.execute('user-1', 'CONTATADO');

    expect(result.status).toBe('CONTATADO');
    expect(repoMock.updateVolunteerStatus).toHaveBeenCalledWith(
      'user-1',
      'CONTATADO',
    );
  });

  it('deve lançar NotFoundException quando voluntário não existir', async () => {
    repoMock.updateVolunteerStatus.mockResolvedValue(null);

    await expect(service.execute('missing', 'ATIVO')).rejects.toThrow(
      NotFoundException,
    );
  });
});
