export interface StudentEnrollmentAddressCommand {
  zipCode?: string;
  street?: string;
  number?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
}

export interface StudentEnrollmentPersonalInformationCommand {
  cpf?: string;
  birthDate?: string;
  disability?: string;
  ethnicityId?: number;
  genderIdentityId?: number;
  sexualOrientationId?: number;
  address?: StudentEnrollmentAddressCommand;
}

export interface StudentEnrollmentSubmittedDocumentsCommand {
  identityCard?: boolean;
  proofOfResidence?: boolean;
  proofOfSchooling?: boolean;
  other?: string;
}

export interface StudentEnrollmentContactCommand {
  id?: string;
  name?: string;
  relationship?: string;
  phone?: string;
  type?: string;
}

export interface EnrollStudentCompleteCommand {
  name: string;
  socialName?: string;
  email: string;
  phone: string;
  courseName: string;
  allergies?: string;
  educationalLevelId: number;
  cpf: string;
  personalInformation: StudentEnrollmentPersonalInformationCommand;
  submittedDocuments: StudentEnrollmentSubmittedDocumentsCommand;
  contacts?: StudentEnrollmentContactCommand[];
}

export interface UpdateStudentCompleteCommand {
  name?: string;
  socialName?: string;
  phone?: string;
  email?: string;
  allergies?: string;
  status?: string;
  educationalLevelId?: number;
  personalInformation?: StudentEnrollmentPersonalInformationCommand;
  submittedDocuments?: StudentEnrollmentSubmittedDocumentsCommand;
  contacts?: StudentEnrollmentContactCommand[];
}
