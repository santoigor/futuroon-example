import { Injectable } from '@nestjs/common';
import {
  IClassRepository,
  FindClassesOptions,
  FindClassesResult,
} from '../ports/class-repository.port';

@Injectable()
export class ListClassesService {
  constructor(private readonly repo: IClassRepository) {}

  async execute(options: FindClassesOptions): Promise<FindClassesResult> {
    return this.repo.findAll(options);
  }
}
