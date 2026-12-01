/** biome-ignore-all lint/correctness/noUnusedVariables: tipos globais declarados para uso por toda a aplicacao */

type VolunteerStatus = "NOVO" | "EM_ANALISE" | "APROVADO" | "REPROVADO";

type VolunteerListStatus = "NOVO" | "CONTATADO" | "ATIVO";

interface VolunteerAddressDto {
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface CreatePublicVolunteerDto {
  personalInformation: {
    name: string;
    email: string;
    phone: string;
    birthDate: string;
    genderIdentityId: number;
    ethnicityId: number;
    cpf: string;
    address: VolunteerAddressDto;
  };
  volunteerProfile: {
    areaOfInterest: string;
    motivation: string;
    skills: string;
    availability: string;
    hasExperience: boolean;
    source: string;
  };
}

interface VolunteerPublicRegistrationResponseDto {
  userId: string;
  volunteerProfileId: string;
  status: VolunteerStatus;
}

interface VolunteerListItemDto {
  userId: string;
  name: string;
  email: string;
  phone: string;
  areaOfInterest: string;
  status: VolunteerListStatus;
  source: string;
  hasExperience: boolean;
  createdAt: string;
}

interface VolunteerListSearchParams {
  page?: number | string;
  pageSize?: number | string;
  search?: string;
  status?: VolunteerListStatus;
  areaOfInterest?: string;
}

interface PaginatedVolunteersResponseDto {
  data: VolunteerListItemDto[];
  page: number;
  pageSize: number;
  total: number;
}

interface UpdateVolunteerStatusDto {
  status: VolunteerListStatus;
}
