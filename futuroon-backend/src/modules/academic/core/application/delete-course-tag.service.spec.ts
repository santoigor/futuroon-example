import { DeleteCourseTagService } from './delete-course-tag.service';
import { NotFoundException } from '@nestjs/common';

describe('DeleteCourseTagService', () => {
  it('should delete when exists', async () => {
    const repoMock = { findById: jest.fn(), delete: jest.fn() } as any;
    const svc = new DeleteCourseTagService(repoMock);

    repoMock.findById.mockResolvedValue({ id: 1 });

    await svc.execute(1);

    expect(repoMock.delete).toHaveBeenCalledWith(1);
  });

  it('should throw when not found', async () => {
    const repoMock = { findById: jest.fn(), delete: jest.fn() } as any;
    const svc = new DeleteCourseTagService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute(1)).rejects.toThrow(NotFoundException);
  });
});
