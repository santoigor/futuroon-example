import { UpdateSyllabusService } from './update-syllabus.service';
import { NotFoundException } from '@nestjs/common';

describe('UpdateSyllabusService', () => {
  it('should update when exists', async () => {
    const repoMock = { findById: jest.fn(), update: jest.fn() } as any;
    const svc = new UpdateSyllabusService(repoMock);

    repoMock.findById.mockResolvedValue({ id: 'id' });
    repoMock.update.mockResolvedValue({ id: 'id', title: 'B' });

    const res = await svc.execute('id', { title: 'B' });
    expect(repoMock.update).toHaveBeenCalledWith('id', { title: 'B' });
    expect(res.title).toBe('B');
  });

  it('should throw when missing', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new UpdateSyllabusService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute('id', { title: 'B' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
