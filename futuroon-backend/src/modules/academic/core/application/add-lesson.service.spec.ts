import { AddLessonService } from './add-lesson.service';
import { LessonType } from '../domain/enums/lesson-type.enum';

describe('AddLessonService', () => {
  it('should create lesson via repo', async () => {
    const repoMock = { create: jest.fn() } as any;
    const svc = new AddLessonService(repoMock);

    repoMock.create.mockResolvedValue({ id: 'id', title: 'A' });

    const res = await svc.execute('syllabus-id', {
      title: 'A',
      duration: 1,
      order: 1,
      type: LessonType.TEORICA,
    });

    expect(repoMock.create).toHaveBeenCalledWith('syllabus-id', {
      title: 'A',
      duration: 1,
      order: 1,
      type: LessonType.TEORICA,
    });
    expect(res.id).toBe('id');
  });
});
