import { AddAssessmentService } from './add-assessment.service';
import { AssessmentType } from '../domain/enums/assessment-type.enum';

describe('AddAssessmentService', () => {
  it('should create assessment via repo', async () => {
    const repoMock = { create: jest.fn() } as any;
    const svc = new AddAssessmentService(repoMock);

    repoMock.create.mockResolvedValue({ id: 'id', title: 'A' });

    const res = await svc.execute('syllabus-id', {
      title: 'A',
      weight: 10,
      type: AssessmentType.PROVA,
    });

    expect(repoMock.create).toHaveBeenCalledWith('syllabus-id', {
      title: 'A',
      weight: 10,
      type: AssessmentType.PROVA,
    });
    expect(res.id).toBe('id');
  });
});
