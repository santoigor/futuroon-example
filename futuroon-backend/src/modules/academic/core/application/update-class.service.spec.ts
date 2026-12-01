import { UpdateClassService } from './update-class.service';
import { NotFoundException } from '@nestjs/common';

describe('UpdateClassService', () => {
  it('should update when exists', async () => {
    const repoMock = { findById: jest.fn(), update: jest.fn() } as any;
    const svc = new UpdateClassService(repoMock);

    repoMock.findById.mockResolvedValue({ id: 'id' });
    repoMock.update.mockResolvedValue({ id: 'id', room: 'Sala 1' });

    const res = await svc.execute('id', { room: 'Sala 1' });
    expect(repoMock.update).toHaveBeenCalledWith('id', { room: 'Sala 1' });
    expect(res.room).toBe('Sala 1');
  });

  it('should throw when missing', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new UpdateClassService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute('id', { room: 'Sala 1' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
