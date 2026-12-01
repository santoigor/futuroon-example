import { GetSyllabusService } from './get-syllabus.service';
import { NotFoundException } from '@nestjs/common';

describe('GetSyllabusService', () => {
  it('should return syllabus when found', async () => {
    const repoMock = { findByIdWithRelations: jest.fn() } as any;
    const svc = new GetSyllabusService(repoMock);

    const syllabus = { id: 'id', title: 'A' };
    repoMock.findByIdWithRelations.mockResolvedValue(syllabus);

    const res = await svc.execute('id');
    expect(res).toBe(syllabus);
  });

  it('should throw NotFoundException when missing', async () => {
    const repoMock = { findByIdWithRelations: jest.fn() } as any;
    const svc = new GetSyllabusService(repoMock);

    repoMock.findByIdWithRelations.mockResolvedValue(null);

    await expect(svc.execute('id')).rejects.toThrow(NotFoundException);
  });
});
