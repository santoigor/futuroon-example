import { EducationalLevel } from '../domain/educational-level.entity';

export abstract class IEducationalLevelRepository {
  abstract findAll(): Promise<EducationalLevel[]>;
}
