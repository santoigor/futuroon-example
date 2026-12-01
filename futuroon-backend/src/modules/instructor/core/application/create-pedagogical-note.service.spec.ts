import { NotFoundException } from '@nestjs/common';
import { PedagogicalNoteType } from '../domain/enums/pedagogical-note-type.enum';
import { CreatePedagogicalNoteService } from './create-pedagogical-note.service';

describe('CreatePedagogicalNoteService', () => {
  it('deve criar anotação pedagógica com sucesso', async () => {
    const repository = {
      createPedagogicalNote: jest.fn().mockResolvedValue({ id: 'note-id' }),
    } as any;

    const service = new CreatePedagogicalNoteService(repository);

    const result = await service.execute({
      studentId: 'student-id',
      authorId: 'author-id',
      classId: 'class-id',
      type: PedagogicalNoteType.GERAL,
      title: 'Participação',
      observation: 'Observação',
    });

    expect(repository.createPedagogicalNote).toHaveBeenCalledTimes(1);
    expect(result.id).toBe('note-id');
  });

  it('deve propagar NotFoundException lançada pelo repositório', async () => {
    const repository = {
      createPedagogicalNote: jest
        .fn()
        .mockRejectedValue(
          new NotFoundException(
            'Não foi possível criar anotação para os vínculos informados.',
          ),
        ),
    } as any;

    const service = new CreatePedagogicalNoteService(repository);

    await expect(
      service.execute({
        studentId: 'student-id',
        authorId: 'author-id',
        classId: 'class-id',
        type: PedagogicalNoteType.GERAL,
        title: 'Participação',
        observation: 'Observação',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
