import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";
import type { LessonJournalFormData } from "@/lib/validations/schemas";

export const instrutorService = {
  async list(): Promise<InstructorsLookup[]> {
    return api.get<InstructorsLookup[]>(`/users/instructors`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.instructors.list],
    });
  },

  async listDirectory(
    params?: InstructorDirectorySearchParams,
  ): Promise<PaginatedInstructors> {
    return api.get<PaginatedInstructors>(
      `/users/instructors/directory`,
      params,
      {
        cache: "force-cache",
        tags: [cacheTags.instructors.directory],
      },
    );
  },

  async getDirectoryById(id: string): Promise<InstructorDetails> {
    return api.get<InstructorDetails>(`/users/instructors/${id}`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.instructors.byId(id), cacheTags.instructors.directory],
    });
  },

  async getStats(): Promise<InstructorStats> {
    return api.get<InstructorStats>(`/instructor/dashboard`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.instructors.dashboard],
    });
  },

  async getClasses(): Promise<InstructorClass[]> {
    return api.get<InstructorClass[]>(`/instructor/classes`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.instructors.classes],
    });
  },

  async getSchoolClass(id: string): Promise<InstructorSchoolClass> {
    return api.get<InstructorSchoolClass>(
      `/instructor/classes/${id}`,
      undefined,
      {
        cache: "force-cache",
        tags: [
          cacheTags.instructors.classById(id),
          cacheTags.instructors.classes,
        ],
      },
    );
  },

  async registerAssessment(id: string, data: Assessment): Promise<Assessment> {
    return api.post<Assessment, Assessment>(
      `/instructor/classes/${id}/assessments`,
      data,
    );
  },

  async getClassAssessments(id: string): Promise<Assessment[]> {
    return api.get<Assessment[]>(
      `/instructor/classes/${id}/assessments`,
      undefined,
      {
        cache: "force-cache",
        tags: [cacheTags.instructors.classById(id)],
      },
    );
  },

  async submitGrades(
    assessmentId: string,
    grades: Array<{ enrollmentId: string; score: number; feedback?: string }>,
  ): Promise<void> {
    return api.post<
      void,
      {
        grades: Array<{
          enrollmentId: string;
          score: number;
          feedback?: string;
        }>;
      }
    >(`/instructor/assessments/${assessmentId}/grades`, { grades });
  },

  async createJounal(
    classId: string,
    data: LessonJournalFormData,
  ): Promise<InstructorJournal> {
    return api.post<InstructorJournal, LessonJournalFormData>(
      `/instructor/classes/${classId}/journals`,
      data,
    );
  },

  async getClassJournals(
    classId: string,
  ): Promise<InstructorJournalListItem[]> {
    return api.get<InstructorJournalListItem[]>(
      `/instructor/classes/${classId}/journals`,
      undefined,
      {
        cache: "force-cache",
        tags: [
          cacheTags.instructors.classJournals(classId),
          cacheTags.instructors.classById(classId),
        ],
      },
    );
  },

  async getJournalById(journalId: string): Promise<InstructorJournalDetails> {
    return api.get<InstructorJournalDetails>(
      `/instructor/journals/${journalId}`,
      undefined,
      {
        cache: "force-cache",
        tags: [cacheTags.instructors.journalById(journalId)],
      },
    );
  },

  async getAssessmentGrades(assessmentId: string): Promise<AssessmentGrade[]> {
    return api.get<AssessmentGrade[]>(
      `/instructor/assessments/${assessmentId}/grades`,
      undefined,
      {
        cache: "force-cache",
        tags: [cacheTags.instructors.assessmentGrades(assessmentId)],
      },
    );
  },
};
