import { Injectable } from '@nestjs/common';
import { IEducationalLevelRepository } from '../ports/educational-level-repository.port';
import { EducationalLevel } from '../domain/educational-level.entity';

@Injectable()
export class ListEducationalLevelsService {
  constructor(private readonly repository: IEducationalLevelRepository) {}

  async execute(): Promise<EducationalLevel[]> {
    return this.repository.findAll();
  }
}
