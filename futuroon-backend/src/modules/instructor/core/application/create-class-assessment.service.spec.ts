import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateClassAssessmentService } from './create-class-assessment.service';

describe('CreateClassAssessmentService', () => {
  it('deve criar avaliação com sucesso', async () => {
    const repository = {
      createClassAssessment: jest
        .fn()
        .mockResolvedValue({ id: 'assessment-id' }),
    } as any;

    const service = new CreateClassAssessmentService(repository);

    const result = await service.execute({
      classId: 'class-id',
      title: 'Prova',
      type: 'PROVA',
      date: new Date('2026-02-28T00:00:00.000Z'),
      weight: 30,
    });

    expect(repository.createClassAssessment).toHaveBeenCalledTimes(1);
    expect(result.id).toBe('assessment-id');
  });

  it('deve validar limite de peso', async () => {
    const repository = {
      createClassAssessment: jest.fn(),
    } as any;

    const service = new CreateClassAssessmentService(repository);

    await expect(
      service.execute({
        classId: 'class-id',
        title: 'Prova',
        type: 'PROVA',
        date: new Date('2026-02-28T00:00:00.000Z'),
        weight: 120,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('deve propagar NotFoundException lançada pelo repositório', async () => {
    const repository = {
      createClassAssessment: jest
        .fn()
        .mockRejectedValue(
          new NotFoundException('Turma não encontrada para avaliação.'),
        ),
    } as any;

    const service = new CreateClassAssessmentService(repository);

    await expect(
      service.execute({
        classId: 'class-id',
        title: 'Prova',
        type: 'PROVA',
        date: new Date('2026-02-28T00:00:00.000Z'),
        weight: 30,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
