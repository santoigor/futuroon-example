import { GetCourseService } from './get-course.service';
import { NotFoundException } from '@nestjs/common';

describe('GetCourseService', () => {
  it('should return course when found', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new GetCourseService(repoMock);

    const course = { id: 1, name: 'X' };
    repoMock.findById.mockResolvedValue(course);

    const res = await svc.execute(1);
    expect(res).toBe(course);
  });

  it('should throw NotFoundException when missing', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new GetCourseService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute(1)).rejects.toThrow(NotFoundException);
  });
});
