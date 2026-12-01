import { Injectable } from '@nestjs/common';
import {
  ClassLiteItem,
  IClassRepository,
} from '../ports/class-repository.port';

@Injectable()
export class ListClassesLiteService {
  constructor(private readonly repository: IClassRepository) {}

  async execute(): Promise<ClassLiteItem[]> {
    return this.repository.findLite();
  }
}
