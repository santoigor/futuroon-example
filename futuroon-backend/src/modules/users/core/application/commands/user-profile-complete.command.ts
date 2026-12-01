export interface CreateUserProfileAddressCommand {
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface UpdateUserProfileAddressCommand {
  zipCode?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export interface CreateUserProfileCompleteCommand {
  cpf: string;
  phone?: string;
  socialName?: string;
  birthDate?: string;
  disability?: string;
  educationalLevelId?: number;
  ethnicityId?: number;
  genderIdentityId?: number;
  sexualOrientationId?: number;
  address: CreateUserProfileAddressCommand;
}

export interface UpdateUserProfileCompleteCommand {
  cpf?: string;
  phone?: string;
  socialName?: string;
  birthDate?: string;
  disability?: string;
  educationalLevelId?: number;
  ethnicityId?: number;
  genderIdentityId?: number;
  sexualOrientationId?: number;
  address?: UpdateUserProfileAddressCommand;
}
