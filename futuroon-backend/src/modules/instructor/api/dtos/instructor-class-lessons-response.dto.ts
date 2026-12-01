import { ApiProperty } from '@nestjs/swagger';
import { InstructorClassDetailsLesson } from '../../core/ports/instructor-repository.port';

export class InstructorClassLessonItemResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Introdução ao módulo' })
  title: string;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ example: true })
  alreadyTaught: boolean;

  @ApiProperty({ example: 1 })
  taughtCount: number;

  static fromResult(
    lesson: InstructorClassDetailsLesson,
  ): InstructorClassLessonItemResponseDto {
    return {
      id: lesson.id,
      title: lesson.title,
      order: lesson.order,
      alreadyTaught: lesson.isTaught,
      taughtCount: lesson.taughtCount,
    };
  }
}
