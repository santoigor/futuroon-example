import { Injectable } from '@nestjs/common';
import { ISexualOrientationRepository } from '../ports/sexual-orientation-repository.port';
import { SexualOrientation } from '../domain/sexual-orientation.entity';

@Injectable()
export class ListSexualOrientationsService {
  constructor(private readonly repository: ISexualOrientationRepository) {}

  async execute(): Promise<SexualOrientation[]> {
    return this.repository.findAll();
  }
}
