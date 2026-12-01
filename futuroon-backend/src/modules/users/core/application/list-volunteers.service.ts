import { Inject, Injectable } from '@nestjs/common';
import {
  IVolunteerRepository,
  VolunteerListFilters,
  VolunteerListResult,
} from '../ports/volunteer-repository.port';

@Injectable()
export class ListVolunteersService {
  constructor(
    @Inject(IVolunteerRepository)
    private readonly volunteerRepository: IVolunteerRepository,
  ) {}

  async execute(filters: VolunteerListFilters): Promise<VolunteerListResult> {
    return this.volunteerRepository.listVolunteers(filters);
  }
}
