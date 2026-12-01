import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  IVolunteerRepository,
  VolunteerListItem,
  VolunteerStatus,
} from '../ports/volunteer-repository.port';

@Injectable()
export class UpdateVolunteerStatusService {
  constructor(
    @Inject(IVolunteerRepository)
    private readonly volunteerRepository: IVolunteerRepository,
  ) {}

  async execute(
    userId: string,
    status: VolunteerStatus,
  ): Promise<VolunteerListItem> {
    const updated = await this.volunteerRepository.updateVolunteerStatus(
      userId,
      status,
    );

    if (!updated) {
      throw new NotFoundException('Voluntário não encontrado.');
    }

    return updated;
  }
}
