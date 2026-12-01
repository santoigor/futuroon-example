import { Injectable, Inject } from '@nestjs/common';
import { IClassRepository } from '../ports/class-repository.port';
import { ClassLookup } from '../domain/class.entity';

@Injectable()
export class ListClassesLookupService {
  constructor(
    @Inject(IClassRepository)
    private readonly repo: IClassRepository,
  ) {}

  execute(): Promise<ClassLookup[]> {
    return this.repo.findAllLookup();
  }
}
