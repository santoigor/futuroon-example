import { NotFoundException } from '@nestjs/common';
import { GetInstructorClassDetailsService } from './get-instructor-class-details.service';

describe('GetInstructorClassDetailsService', () => {
  it('deve lançar NotFoundException quando a turma não existir', async () => {
    const repository = {
      getClassDetails: jest.fn().mockResolvedValue(null),
    } as any;

    const service = new GetInstructorClassDetailsService(repository);

    await expect(
      service.execute({ classId: 'class-id', instructorId: 'user-id' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
