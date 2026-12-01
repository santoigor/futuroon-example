import { UpdateClassStatusService } from './update-class-status.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ClassStatus } from '../domain/enums/class-status.enum';

describe('UpdateClassStatusService', () => {
  it('should update status when exists', async () => {
    const repoMock = { findById: jest.fn(), updateStatus: jest.fn() } as any;
    const svc = new UpdateClassStatusService(repoMock);

    repoMock.findById.mockResolvedValue({
      id: 'id',
      status: ClassStatus.PLANEJADA,
    });
    repoMock.updateStatus.mockResolvedValue({
      id: 'id',
      status: 'EM_ANDAMENTO',
    });

    const res = await svc.execute('id', ClassStatus.EM_ANDAMENTO);
    expect(repoMock.updateStatus).toHaveBeenCalledWith(
      'id',
      ClassStatus.EM_ANDAMENTO,
    );
    expect(res.status).toBe('EM_ANDAMENTO');
  });

  it('should throw when missing', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new UpdateClassStatusService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute('id', ClassStatus.EM_ANDAMENTO)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw when transition is invalid', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new UpdateClassStatusService(repoMock);

    repoMock.findById.mockResolvedValue({
      id: 'id',
      status: ClassStatus.CONCLUIDA,
    });

    await expect(svc.execute('id', ClassStatus.EM_ANDAMENTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});
