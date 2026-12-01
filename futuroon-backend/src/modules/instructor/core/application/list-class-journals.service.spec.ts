import { ListClassJournalsService } from './list-class-journals.service';

describe('ListClassJournalsService', () => {
  it('deve encaminhar a listagem para o repositório', async () => {
    const repository = {
      listClassJournals: jest.fn().mockResolvedValue([]),
    } as any;

    const service = new ListClassJournalsService(repository);

    await service.execute({
      classId: 'class-id',
      instructorId: 'user-id',
    });

    expect(repository.listClassJournals).toHaveBeenCalledWith(
      'class-id',
      'user-id',
    );
  });
});
