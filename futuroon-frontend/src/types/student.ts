/** biome-ignore-all lint/correctness/noUnusedVariables: tipos globais declarados para uso por toda a aplicacao */

type StudentStatus =
  | "INTERESSADO"
  | "MATRICULADO"
  | "FORMADO"
  | "NAO_MATRICULADO"
  | "EVADIDO";

interface Course {
  id: number;
  name: string;
}

interface Student {
  id: string;
  name: string;
  socialName: string;
  email: string;
  phone: string;
  status: StudentStatus;
}

interface StudentLookup {
  id: string;
  name: string;
}

interface InterestedStudent {
  id: string;
  name: string;
  email: string;
  phone: string;
  courseName: string;
  age: number;
}

interface InterestedStudentBatchRegistered {
  students: InterestedStudent[];
}

interface StudentsResponse {
  students: Student[];
}

interface StudentResponseDto {
  id: string;
  name: string;
  socialName: string;
  phone: string;
  email: string;
  courseOfInterestId: number;
  cpf: string;
  birthDate: string;
  status: StudentStatus;
  disability: string;
  allergies: string;
  educationalLevelId?: number;
  educationalLevel: EducationalLevel;
  personalInformation?: {
    cpf: string;
    birthDate: string;
    disability?: string;
    ethnicityId: number;
    genderIdentityId: number;
    sexualOrientationId: number;
    address: Address;
  };
  submittedDocuments?: SubmittedDocuments;
  contacts: Contact[];
  createdAt: string;
  updatedAt: string;
}

interface StudentAcademicProfileContact {
  id: number;
  name: string;
  relationship: string;
  phone: string;
  type: string;
}

interface StudentAcademicProfileAttendance {
  attendanceId: string;
  classId: string;
  classCode: string;
  classJournalId: string;
  lessonId: string;
  lessonTitle: string;
  date: string;
  status: string;
  justification: string | null;
}

interface StudentAcademicProfileClass {
  classId: string;
  classCode: string;
  classStatus: string;
  attendances: StudentAcademicProfileAttendance[];
}

interface StudentAcademicProfileGrade {
  studentGradeId: string;
  classId: string;
  classCode: string;
  classAssessmentId: string;
  assessmentTitle: string;
  assessmentType: string;
  assessmentDate: string;
  weight: number;
  score: number;
  feedback: string | null;
}

interface StudentAcademicProfileNote {
  id: string;
  type: string;
  title: string;
  observation: string;
  classId: string | null;
  classCode: string | null;
  authorId: string;
  authorName: string;
  createdAt: string;
}

type StudentAcademicProfileNoteType =
  | "GERAL"
  | "COMPORTAMENTO"
  | "DESEMPENHO"
  | "ALERTA";

interface CreateStudentNoteDto {
  type: StudentAcademicProfileNoteType;
  title: string;
  observation: string;
  classId: string;
}

interface CreateStudentNoteResponseDto {
  id: string;
  studentId: string;
  authorId: string;
  classId: string;
  type: StudentAcademicProfileNoteType;
  title: string;
  observation: string;
  createdAt: string;
}

interface StudentAcademicProfilePersonalInformation {
  cpf: string | null;
  birthDate: string | null;
  gender: string | null;
  ethnicity: string | null;
  zipCode: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
}

interface StudentAcademicProfileResponseDto {
  studentId: string;
  studentName: string;
  enrolledAt: string;
  email: string;
  phone: string;
  allergies: string | null;
  contacts: StudentAcademicProfileContact[];
  classes: StudentAcademicProfileClass[];
  grades: StudentAcademicProfileGrade[];
  notes: StudentAcademicProfileNote[];
  personalInformation: StudentAcademicProfilePersonalInformation | null;
}

type ContactType = "Emergência" | "Responsável";

interface Contact {
  id?: string;
  name: string;
  relationship: string;
  phone: string;
  type: ContactType;
}

interface EducationalLevel {
  id: number;
  level: string;
}

interface ListStudentsResponseDto {
  data: StudentResponseDto[];
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

interface EnrollStudentDto {
  classId: string;
}

interface UpdateStudentDto {
  name: string;
  socialName: string;
  phone: string;
  email: string;
  allergies: string;
  status: StudentStatus;
  educationalLevelId: number;
  personalInformation: {
    cpf: string;
    birthDate: string;
    disability: string;
    ethnicityId: number;
    genderIdentityId: number;
    sexualOrientationId: number;
    address: Address;
  };
  submittedDocuments: SubmittedDocuments;
  contacts: Array<{
    id?: string;
    name: string;
    relationship: string;
    phone: string;
    type: string;
  }>;
}
