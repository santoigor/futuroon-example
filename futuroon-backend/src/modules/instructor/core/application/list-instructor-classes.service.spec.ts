import { ListInstructorClassesService } from './list-instructor-classes.service';
import { InstructorClassStatusFilter } from '../domain/enums/instructor-class-status-filter.enum';

describe('ListInstructorClassesService', () => {
  it('deve mapear FINALIZADA para CONCLUIDA', async () => {
    const repository = {
      listClasses: jest.fn().mockResolvedValue([]),
    } as any;

    const service = new ListInstructorClassesService(repository);

    await service.execute({
      instructorId: 'instrutor-id',
      status: InstructorClassStatusFilter.FINALIZADA,
    });

    expect(repository.listClasses).toHaveBeenCalledWith(
      'instrutor-id',
      'CONCLUIDA',
    );
  });
});
