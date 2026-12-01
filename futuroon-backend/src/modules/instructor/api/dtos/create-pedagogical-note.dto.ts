import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PedagogicalNoteType } from '../../core/domain/enums/pedagogical-note-type.enum';

export class CreatePedagogicalNoteDto {
  @ApiProperty({
    enum: PedagogicalNoteType,
    example: PedagogicalNoteType.GERAL,
  })
  @IsEnum(PedagogicalNoteType, { message: 'type inválido.' })
  type: PedagogicalNoteType;

  @ApiProperty({ example: 'Participação' })
  @IsString({ message: 'title deve ser uma string.' })
  @IsNotEmpty({ message: 'title é obrigatório.' })
  title: string;

  @ApiProperty({ example: 'Aluno com boa participação em sala.' })
  @IsString({ message: 'observation deve ser uma string.' })
  @IsNotEmpty({ message: 'observation é obrigatório.' })
  observation: string;

  @ApiProperty({ required: false, example: 'uuid' })
  @IsString({ message: 'classId deve ser uma string.' })
  @IsOptional()
  classId?: string;
}

export class PedagogicalNoteResponseDto {
  @ApiProperty({ example: 'uuid' })
  id: string;

  @ApiProperty({ example: 'uuid' })
  studentId: string;

  @ApiProperty({ example: 'uuid' })
  authorId: string;

  @ApiProperty({ required: false, example: 'uuid' })
  classId?: string;

  @ApiProperty({ example: 'GERAL' })
  type: string;

  @ApiProperty({ example: 'Participação' })
  title: string;

  @ApiProperty({ example: 'Aluno com boa participação em sala.' })
  observation: string;

  @ApiProperty({ example: '2026-02-28T10:00:00.000Z' })
  createdAt: Date;
}
