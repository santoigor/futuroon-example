import { NotFoundException } from '@nestjs/common';
import { GetStudentAcademicProfileService } from './get-student-academic-profile.service';

describe('GetStudentAcademicProfileService', () => {
  it('deve lançar NotFoundException quando o aluno não existir', async () => {
    const repository = {
      getStudentAcademicProfile: jest.fn().mockResolvedValue(null),
    } as any;

    const service = new GetStudentAcademicProfileService(repository);

    await expect(service.execute('student-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
