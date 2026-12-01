export const VOLUNTEER_PERMISSION_MODULES = [
  'VOLUNTÁRIO',
  'VOLUNTARIO',
] as const;

export type VolunteerStatus = 'NOVO' | 'CONTATADO' | 'ATIVO';

export interface CreateVolunteerInput {
  personalInformation: {
    name: string;
    email: string;
    phone?: string;
    birthDate?: string;
    genderIdentityId?: number;
    ethnicityId?: number;
    cpf?: string;
    address: {
      zipCode: string;
      street: string;
      number: string;
      complement?: string;
      neighborhood: string;
      city: string;
      state: string;
    };
  };
  volunteerProfile: {
    areaOfInterest: string;
    motivation: string;
    skills: string;
    availability: string;
    hasExperience: boolean;
    source?: string;
  };
}

export interface VolunteerListFilters {
  page: number;
  pageSize: number;
  search?: string;
  status?: VolunteerStatus;
  areaOfInterest?: string;
}

export interface VolunteerListItem {
  userId: string;
  name: string;
  email: string;
  phone?: string | null;
  areaOfInterest: string;
  status: VolunteerStatus;
  source?: string | null;
  hasExperience: boolean;
  createdAt: Date;
}

export interface VolunteerListResult {
  data: VolunteerListItem[];
  total: number;
}

export interface CreatedVolunteerResult {
  userId: string;
  volunteerProfileId: string;
  status: VolunteerStatus;
}

export abstract class IVolunteerRepository {
  abstract createPublicVolunteer(
    input: CreateVolunteerInput,
  ): Promise<CreatedVolunteerResult>;

  abstract listVolunteers(
    filters: VolunteerListFilters,
  ): Promise<VolunteerListResult>;

  abstract updateVolunteerStatus(
    userId: string,
    status: VolunteerStatus,
  ): Promise<VolunteerListItem | null>;
}
