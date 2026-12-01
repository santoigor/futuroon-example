/** biome-ignore-all lint/correctness/noUnusedVariables: tipos globais declarados para uso por toda a aplicacao */

interface MonthlyClassReportClass {
  id: string;
  code: string;
  status: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
}

interface MonthlyClassReportSyllabus {
  id: string;
  title: string;
  description: string;
  totalHours: number;
}

interface MonthlyClassReportLesson {
  id: string;
  title: string;
  description: string;
  duration: number;
  order: number;
  type: LessonsType | string;
}

interface MonthlyClassReportEnrollment {
  studentId: string;
  studentName: string;
  studentEmail: string;
  status: string;
}

interface MonthlyClassReportResponse {
  class: MonthlyClassReportClass;
  syllabus: MonthlyClassReportSyllabus;
  lessons: MonthlyClassReportLesson[];
  enrollments: MonthlyClassReportEnrollment[];
}

type StudentCertificateType = "CONCLUSION" | "ENROLLMENT";

interface StudentCertificateReportStudent {
  id: string;
  name: string;
  socialName: string;
  email: string;
  status: StudentStatus | string;
}

interface StudentCertificateReportEnrollment {
  class: ClassLookup;
  course: Course;
  enrolledAt: string;
}

interface StudentCertificateReportResponse {
  student: StudentCertificateReportStudent;
  enrollment: StudentCertificateReportEnrollment;
}
