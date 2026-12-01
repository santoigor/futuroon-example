/* eslint-disable @typescript-eslint/no-unused-vars */
/** biome-ignore-all lint/correctness/noUnusedVariables: **/
type UserRole =
  | "ADMIN"
  | "COORDINATOR"
  | "INSTRUTOR"
  | "HUMAN_RESOURCES"
  | "DEVELOPER";

interface User {
  id: string;
  name: string;
  email: string;
  roles: UserRole[];
  isActive: boolean;
}

interface RoleOption {
  value: UserRole;
  label: string;
  module: string;
}

interface CourseResponseDto {
  id: number;
  name: string;
  tags: CourseTagResponseDto[];
}

interface CreateCourseDto {
  name: string;
  tagIds: number[];
}

type UpdateCourseDto = CreateCourseDto;

interface CourseTagResponseDto {
  id: number;
  name: string;
}

interface CreateCourseTagDto {
  name: string;
}

interface PersonalInformationResponseDto {
  id: string;
  fullName: string;
  phoneNumber: string;
  birthDate: string;
  ethnicRacialIdentificationId: number;
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

interface CreatePersonalInformationRequestDto {
  fullName: string;
  phoneNumber: string;
  birthDate: string;
  ethnicRacialIdentificationId: number;
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

type UpdatePersonalInformationRequestDto =
  Partial<CreatePersonalInformationRequestDto>;

type Tag = {
  id: number;
  name: string;
};

interface RedefinePasswordDto {
  newPassword: string;
}

interface RedefinePasswordResponseDto {
  message: string;
}

interface EthnicRacialResponseDto {
  id: number;
  name: string;
}

interface GenderIdentityResponseDto {
  id: number;
  name: string;
}

interface SexualOrientationResponseDto {
  id: number;
  name: string;
}

interface Options {
  id: number | string;
  label: string;
}

interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
}

interface Address {
  id?: string;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface PersonalInformation {
  cpf: string;
  birthDate: string;
  disability?: string;
  ethnicityId: number;
  genderIdentityId: number;
  sexualOrientationId: number;
  address: Address;
}

interface SubmittedDocuments {
  identityCard: boolean;
  proofOfResidence: boolean;
  proofOfSchooling: boolean;
  other?: string;
}

interface StudentPayload {
  name: string;
  socialName: string;
  email: string;
  phone: string;
  courseName: string;
  allergies?: string;
  educationalLevelId: number;
  personalInformation: PersonalInformation;
  submittedDocuments: SubmittedDocuments;
  contacts: Contact[];
}

interface EducationalLevelResponseDto {
  id: number;
  level: string;
}

interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
  erro?: boolean;
}

interface AddressData {
  street: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface EnrollStudentInClass {
  studentId: string;
}

type ApiRole = "ADMIN" | "COORDINATOR" | "INSTRUCTOR";

interface ApiUser {
  id: string;
  name: string;
  socialName: string;
  email: string;
  roles: ApiRole[];
  mustChangePassword: boolean;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
}

interface ClientLoginResponse {
  roles: ApiRole[];
  mustChangePassword: boolean;
}

type ActionResult<T = void> =
  | { success: true; data: T; message?: string }
  | { success: false; message: string };

interface Syllabus {
  id: string;
  title: string;
  totalHours: number;
  courseId: number;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedSyllabusesResponse {
  data: Syllabus[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

interface DetailedSyllabus {
  id: string;
  title: string;
  description: string;
  totalHours: number;
  objectives: string[];
  courseId: number;
  lessons: Lesson[];
  assessments: SyllabusAssessment[];
  createdAt: string;
  updatedAt: string;
}

interface SyllabusAssessment {
  id: string;
  title: string;
  weight: number;
  type: AssessmentsType;
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: number;
  order: number;
  type: LessonsType;
}

interface Assessment {
  title: string;
  id: string;
  date: string;
  weight: number;
  type: AssessmentsType;
}

interface AssessmentGrade {
  id: string;
  classAssessmentId: string;
  enrollmentId: string;
  studentId: string;
  studentName: string;
  name: string;
  studentEmail: string;
  score: number;
  feedback?: string;
  createdAt: string;
}

type LessonsType = "TEORICA" | "PRATICA" | "AVALIACAO";
type AssessmentsType = "PROVA" | "TRABALHO" | "PARTICIPACAO" | "APRESENTACAO";

interface SearchParams {
  page?: number | string;
  pageSize?: number;
  limit?: number;
  offset?: number;
  search?: string;
  isActive?: boolean;
  type?: string;
  statusCode?: number;
  status?: StudentStatus | undefined;
  orderBy?: "name" | "status" | "createdAt" | "updatedAt";
  order?: "asc" | "desc";
  courseId?: string;
  title?: string;
  startDate?: string;
  endDate?: string;
}

interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

type ClassStatus = "PLANEJADA" | "CONCLUIDA" | "CANCELADA" | "EM_ANDAMENTO";

type ClassDeletionOutcome =
  | { deleted: true }
  | { deleted: false; confirmationMessage: string };

interface SchoolClass {
  id: string;
  code: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  room: string;
  capacity: number;
  status: ClassStatus;
  instructorId: string;
  syllabusId: string;
  instructorName: string;
  syllabusName: string;
  courseName?: string;
  courseTagName?: string;
  createdAt: string;
  updatedAt: string;
}

interface RecentClass {
  id: string;
  code: string;
  status: ClassStatus;
  instructorId: string;
  startDate: string;
  endDate: string;
  syllabus: {
    id: string;
    title: string;
  };
}

type PaginatedClasses = PaginatedResponse<SchoolClass>;

interface ClassInstructor {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

interface DetailedClass {
  class: SchoolClass;
  progress: number;
  instructor?: ClassInstructor;
}

interface SyllabusLookup {
  id: string;
  title: string;
  course: {
    id: number;
    name: string;
  };
}

interface InstructorsLookup {
  id: string;
  name: string;
  email: string;
}

interface InstructorDirectoryItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  classesCount: number;
  activeClassesCount: number;
}

interface InstructorDirectorySummary {
  total: number;
  active: number;
  withClasses: number;
}

type PaginatedInstructors = PaginatedResponse<InstructorDirectoryItem> & {
  summary: InstructorDirectorySummary;
};

interface InstructorDirectorySearchParams {
  page?: number | string;
  pageSize?: number | string;
  search?: string;
  status?: string;
}

interface InstructorDetailsClass {
  id: string;
  code: string;
  status: ClassStatus;
  startDate: string;
  endDate: string;
  syllabusTitle: string;
}

interface InstructorDetails {
  id: string;
  name: string;
  socialName: string | null;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  cpf: string | null;
  birthDate: string | null;
  classes: InstructorDetailsClass[];
}

interface InviteResponse {
  userId: string;
  email: string;
  temporaryPassword: string;
  message: string;
}

interface UpdateCoordenadorInput {
  isActive?: boolean;
  name?: string;
  email?: string;
}

interface CreateUserInput {
  name: string;
  email: string;
  roles: string[];
}

interface UserIdPayload {
  userId: string;
}

type Admin = User;

type Coordinator = User;

interface ClassLookup {
  id: string;
  code: string;
}

interface InstructorStats {
  activeClasses: number;
  totalStudents: number;
  journalsThisMonth: number;
  averageAttendance: number;
}

interface InstructorClass {
  id: string;
  code: string;
  status: ClassStatus;
  startDate: string;
  endDate: string;
  syllabusTitle: string;
  totalLessons: number;
  taughtLessons: number;
  progressPercentage: number;
}

interface InstructorSchoolClass {
  id: string;
  code: string;
  status: ClassStatus;
  startDate: string;
  endDate: string;
  syllabusId?: string;
  syllabusTitle: string;
  syllabusDescription?: string;
  totalLessons: number;
  taughtLessons: number;
  lessons: InstructorClassLesson[];
  students: InstructorClassStudent[];
  assessments: Assessment[];
}

interface InstructorClassLesson {
  id: string;
  title: string;
  order: number;
  isTaught: boolean;
  taughtCount: number;
}

interface InstructorClassStudent {
  enrollmentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  absences: number;
  averageGrade: number;
}

interface InstructorJournal {
  id: string;
  classId: string;
  lessonId: string;
  instructorId: string;
  date: string;
  type: LessonsType;
  content: string;
  summary: string;
  observations?: string;
  attendancesCount: number;
  createdAt: string;
}

type JournalAttendanceStatus =
  | "PRESENTE"
  | "AUSENTE"
  | "JUSTIFICADO"
  | "ABONADO";

interface InstructorJournalAttendance {
  enrollmentId: string;
  status: JournalAttendanceStatus;
  justification?: string | null;
}

interface InstructorJournalListItem {
  id?: string;
  journalId?: string;
  lessonId: string;
  date: string;
  type: LessonsType;
  content: string;
  summary: string;
  observations?: string | null;
  attendances: InstructorJournalAttendance[];
}

interface InstructorJournalDetails extends InstructorJournalListItem {
  id: string;
  classId?: string;
  instructorId?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface CoordinatorMetricsBucket {
  total: number;
  active: number;
  planned?: number;
  dropout?: number;
}

interface CoordinatorMetricsDashboardResponse {
  classes: CoordinatorMetricsBucket;
  students: CoordinatorMetricsBucket;
  instructors: number;
  interestedStudents: number;
}

interface CoordinatorMetricsItem {
  label: string;
  total: number;
}

interface CoordinatorMetricsDemographicsResponse {
  neighborhoods: CoordinatorMetricsItem[];
  genders: CoordinatorMetricsItem[];
  ethnicities: CoordinatorMetricsItem[];
}
