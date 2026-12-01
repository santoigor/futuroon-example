import { ApiExtraModels, ApiProperty } from '@nestjs/swagger';
import { Syllabus } from '../../core/domain/syllabus.entity';
import { Lesson } from '../../core/domain/lesson.entity';
import { Assessment } from '../../core/domain/assessment.entity';

export class LessonResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Intro ao HTML' })
  title: string;

  @ApiProperty({ example: 'Conceitos basicos de HTML', required: false })
  description?: string;

  @ApiProperty({ example: 2 })
  duration: number;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ example: 'TEORICA' })
  type: string;

  static fromDomain(domain: Lesson): LessonResponseDto {
    const dto = new LessonResponseDto();
    dto.id = domain.id!;
    dto.title = domain.title;
    dto.description = domain.description;
    dto.duration = domain.duration;
    dto.order = domain.order;
    dto.type = domain.type;
    return dto;
  }
}

export class AssessmentResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Avaliacao Front-end' })
  title: string;

  @ApiProperty({ example: 20 })
  weight: number;

  @ApiProperty({ example: 'PROVA' })
  type: string;

  static fromDomain(domain: Assessment): AssessmentResponseDto {
    const dto = new AssessmentResponseDto();
    dto.id = domain.id!;
    dto.title = domain.title;
    dto.weight = domain.weight;
    dto.type = domain.type;
    return dto;
  }
}

@ApiExtraModels(LessonResponseDto, AssessmentResponseDto)
export class SyllabusResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Desenvolvimento Web - Noite' })
  title: string;

  @ApiProperty({ example: 'Ementa para turma noturna', required: false })
  description?: string;

  @ApiProperty({ example: 120 })
  totalHours: number;

  @ApiProperty({ example: ['Aprender HTML', 'Aprender CSS'], type: [String] })
  objectives: string[];

  @ApiProperty({ example: 1 })
  courseId: number;

  @ApiProperty({ type: () => LessonResponseDto, isArray: true })
  lessons: LessonResponseDto[];

  @ApiProperty({ type: () => AssessmentResponseDto, isArray: true })
  assessments: AssessmentResponseDto[];

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-13T10:00:00Z' })
  updatedAt: Date;

  static fromDomain(domain: Syllabus): SyllabusResponseDto {
    const dto = new SyllabusResponseDto();
    dto.id = domain.id!;
    dto.title = domain.title;
    dto.description = domain.description;
    dto.totalHours = domain.totalHours;
    dto.objectives = domain.objectives;
    dto.courseId = Number(domain.courseId);
    dto.lessons = (domain.lessons || []).map((l) =>
      LessonResponseDto.fromDomain(l),
    );
    dto.assessments = (domain.assessments || []).map((a) =>
      AssessmentResponseDto.fromDomain(a),
    );
    dto.createdAt = domain.createdAt!;
    dto.updatedAt = domain.updatedAt!;
    return dto;
  }
}
