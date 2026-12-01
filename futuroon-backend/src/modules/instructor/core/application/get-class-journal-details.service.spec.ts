import { GetClassJournalDetailsService } from './get-class-journal-details.service';

describe('GetClassJournalDetailsService', () => {
  it('deve retornar null quando o journal não existir', async () => {
    const repository = {
      getClassJournal: jest.fn().mockResolvedValue(null),
    } as any;

    const service = new GetClassJournalDetailsService(repository);

    const result = await service.execute({
      journalId: 'journal-id',
      instructorId: 'user-id',
    });

    expect(result).toBeNull();
  });
});
