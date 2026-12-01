import { DeleteAssessmentService } from './delete-assessment.service';
import { NotFoundException } from '@nestjs/common';

describe('DeleteAssessmentService', () => {
  it('should delete when exists', async () => {
    const repoMock = { findById: jest.fn(), delete: jest.fn() } as any;
    const svc = new DeleteAssessmentService(repoMock);

    repoMock.findById.mockResolvedValue({ id: 'id' });
    repoMock.delete.mockResolvedValue(undefined);

    await svc.execute('id');
    expect(repoMock.delete).toHaveBeenCalledWith('id');
  });

  it('should throw when missing', async () => {
    const repoMock = { findById: jest.fn() } as any;
    const svc = new DeleteAssessmentService(repoMock);

    repoMock.findById.mockResolvedValue(null);

    await expect(svc.execute('id')).rejects.toThrow(NotFoundException);
  });
});
