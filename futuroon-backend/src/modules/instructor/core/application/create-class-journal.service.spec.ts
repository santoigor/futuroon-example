import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateClassJournalService } from './create-class-journal.service';
import { AttendanceStatus } from '../domain/enums/attendance-status.enum';

describe('CreateClassJournalService', () => {
  it('deve criar diário de aula com sucesso', async () => {
    const repository = {
      createClassJournal: jest.fn().mockResolvedValue({ id: 'journal-id' }),
    } as any;

    const service = new CreateClassJournalService(repository);

    const result = await service.execute({
      classId: 'class-id',
      lessonId: 'lesson-id',
      instructorId: 'instrutor-id',
      date: new Date('2026-02-28T00:00:00.000Z'),
      type: 'TEORICA',
      content: 'Conteúdo',
      summary: 'Resumo',
      attendances: [
        {
          enrollmentId: 'enrollment-id',
          status: AttendanceStatus.PRESENTE,
        },
      ],
    });

    expect(repository.createClassJournal).toHaveBeenCalledTimes(1);
    expect(result.id).toBe('journal-id');
  });

  it('deve propagar NotFoundException lançada pelo repositório', async () => {
    const repository = {
      createClassJournal: jest
        .fn()
        .mockRejectedValue(
          new NotFoundException(
            'Não foi possível criar diário: vínculo com turma, aula ou matrícula inválido.',
          ),
        ),
    } as any;

    const service = new CreateClassJournalService(repository);

    await expect(
      service.execute({
        classId: 'class-id',
        lessonId: 'lesson-id',
        instructorId: 'instrutor-id',
        date: new Date('2026-02-28T00:00:00.000Z'),
        type: 'TEORICA',
        content: 'Conteúdo',
        summary: 'Resumo',
        attendances: [
          {
            enrollmentId: 'enrollment-id',
            status: AttendanceStatus.PRESENTE,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('deve propagar BadRequestException lançada pelo repositório', async () => {
    const repository = {
      createClassJournal: jest
        .fn()
        .mockRejectedValue(
          new BadRequestException(
            'Já existe registro de presença para a combinação informada.',
          ),
        ),
    } as any;

    const service = new CreateClassJournalService(repository);

    await expect(
      service.execute({
        classId: 'class-id',
        lessonId: 'lesson-id',
        instructorId: 'instrutor-id',
        date: new Date('2026-02-28T00:00:00.000Z'),
        type: 'TEORICA',
        content: 'Conteúdo',
        summary: 'Resumo',
        attendances: [
          {
            enrollmentId: 'enrollment-id',
            status: AttendanceStatus.PRESENTE,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
