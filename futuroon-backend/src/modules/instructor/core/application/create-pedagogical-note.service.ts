import { Injectable } from '@nestjs/common';
import {
  CreatePedagogicalNoteInput,
  CreatePedagogicalNoteResult,
  IInstructorRepository,
} from '../ports/instructor-repository.port';

@Injectable()
export class CreatePedagogicalNoteService {
  constructor(private readonly repository: IInstructorRepository) {}

  async execute(
    input: CreatePedagogicalNoteInput,
  ): Promise<CreatePedagogicalNoteResult> {
    return this.repository.createPedagogicalNote(input);
  }
}
