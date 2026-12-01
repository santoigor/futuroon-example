import { UpdateCourseService } from './update-course.service';
import { NotFoundException } from '@nestjs/common';

describe('UpdateCourseService', () => {
  it('should update when exists', async () => {
    const repoMock = { findById: jest.fn(), update: jest.fn() } as any;
    const svc = new UpdateCourseService(repoMock);

    repoMock.findById.mockResolvedValue({ id: 1 });
    repoMock.update.mockResolvedValue({ id: 1, name: 'B' });

    const res = await svc.execute(1, { name: 'B' } as any);
    expect(repoMock.update).toHaveBeenCalledWith(1, { name: 'B' });
    expect(res).toEqual({ id: 1, name: 'B' });
  });

  it('should throw when not found', async () => {
    const repoMock = { findById: jest.fn(), update: jest.fn() } as any;
    const svc = new UpdateCourseService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute(1, { name: 'x' } as any)).rejects.toThrow(
      NotFoundException,
    );
  });
});
