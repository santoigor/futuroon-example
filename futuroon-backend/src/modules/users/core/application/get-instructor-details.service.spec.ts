import { NotFoundException } from '@nestjs/common';
import { GetInstructorDetailsService } from './get-instructor-details.service';

describe('GetInstructorDetailsService', () => {
  it('should return the instructor found by the repository', async () => {
    const repoMock = { findInstructorDetails: jest.fn() } as any;
    const svc = new GetInstructorDetailsService(repoMock);

    const instructor = { id: 'id', name: 'Instrutor', classes: [] };
    repoMock.findInstructorDetails.mockResolvedValue(instructor);

    const res = await svc.execute('id');

    expect(repoMock.findInstructorDetails).toHaveBeenCalledWith('id');
    expect(res).toBe(instructor);
  });

  it('should throw when the user is not an instructor', async () => {
    const repoMock = { findInstructorDetails: jest.fn() } as any;
    const svc = new GetInstructorDetailsService(repoMock);

    repoMock.findInstructorDetails.mockResolvedValue(null);

    await expect(svc.execute('id')).rejects.toThrow(NotFoundException);
  });
});
