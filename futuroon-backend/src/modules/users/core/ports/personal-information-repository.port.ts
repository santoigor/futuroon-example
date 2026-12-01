import { PersonalInformation } from '../domain/personal-information.entity';

export abstract class IPersonalInformationRepository {
  abstract create(data: PersonalInformation): Promise<PersonalInformation>;
  abstract update(data: PersonalInformation): Promise<PersonalInformation>;
  abstract findById(id: string): Promise<PersonalInformation | null>;
}
