import { Injectable, NotFoundException } from '@nestjs/common';
import { IPersonalInformationRepository } from '../ports/personal-information-repository.port';
import { PersonalInformation } from '../domain/personal-information.entity';

@Injectable()
export class GetPersonalInformationService {
  constructor(private readonly repository: IPersonalInformationRepository) {}

  async execute(id: string): Promise<PersonalInformation> {
    const info = await this.repository.findById(id);

    if (!info) {
      throw new NotFoundException('Personal information not found');
    }

    return info;
  }
}
