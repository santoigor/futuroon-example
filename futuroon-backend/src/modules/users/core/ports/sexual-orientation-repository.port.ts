import { SexualOrientation } from '../domain/sexual-orientation.entity';

export abstract class ISexualOrientationRepository {
  abstract findAll(): Promise<SexualOrientation[]>;
  abstract findById(id: number): Promise<SexualOrientation | null>;
}
