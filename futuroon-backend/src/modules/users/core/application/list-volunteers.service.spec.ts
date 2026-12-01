import { ListVolunteersService } from './list-volunteers.service';
import { IVolunteerRepository } from '../ports/volunteer-repository.port';

describe('ListVolunteersService', () => {
  const repoMock: jest.Mocked<IVolunteerRepository> = {
    createPublicVolunteer: jest.fn(),
    listVolunteers: jest.fn(),
    updateVolunteerStatus: jest.fn(),
  };

  const service = new ListVolunteersService(repoMock);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve retornar lista paginada de voluntários', async () => {
    repoMock.listVolunteers.mockResolvedValue({
      data: [
        {
          userId: 'user-1',
          name: 'Maria',
          email: 'maria@teste.com',
          phone: '21999999999',
          areaOfInterest: 'Apoio',
          status: 'NOVO',
          source: 'Indicação',
          hasExperience: true,
          createdAt: new Date('2026-02-26T12:00:00.000Z'),
        },
      ],
      total: 1,
    });

    const result = await service.execute({
      page: 0,
      pageSize: 10,
      search: 'maria',
    });

    expect(result.total).toBe(1);
    expect(result.data[0].userId).toBe('user-1');
    expect(repoMock.listVolunteers).toHaveBeenCalledWith({
      page: 0,
      pageSize: 10,
      search: 'maria',
    });
  });
});
