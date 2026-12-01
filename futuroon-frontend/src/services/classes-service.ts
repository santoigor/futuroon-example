import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";
import type { ClassFormData } from "@/lib/validations/schemas";

export const classesService = {
  async enrollInClass(id: string, data: EnrollStudentInClass): Promise<void> {
    return api.post<void, EnrollStudentInClass>(`/classes/${id}/enroll`, data);
  },

  async create(data: ClassFormData): Promise<ClassFormData> {
    return api.post<ClassFormData, ClassFormData>(`/classes`, data);
  },

  async edit(id: string, data: ClassFormData): Promise<ClassFormData> {
    return api.put<ClassFormData, ClassFormData>(`/classes/${id}`, data);
  },

  async updateStatus(id: string, status: ClassStatus): Promise<ClassFormData> {
    return api.patch<ClassFormData, { status: ClassStatus }>(
      `/classes/${id}/status`,
      {
        status,
      },
    );
  },

  async list(params?: SearchParams): Promise<PaginatedClasses> {
    return api.get<PaginatedClasses>(`/classes`, params, {
      cache: "force-cache",
      tags: [cacheTags.classes.list],
    });
  },

  async getRecent(): Promise<RecentClass[]> {
    return api.get<RecentClass[]>(`/classes/recent`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.classes.recent],
    });
  },

  async getById(id: string): Promise<DetailedClass> {
    return api.get<DetailedClass>(`/classes/${id}`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.classes.byId(id)],
    });
  },

  async getStudents(id: string): Promise<StudentsResponse> {
    return api.get<StudentsResponse>(`/classes/${id}/students`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.classes.students(id), cacheTags.students.list],
    });
  },

  async deleteClass(id: string, confirm = false): Promise<void> {
    return api.delete<void>(`/classes/${id}${confirm ? "?confirm=true" : ""}`);
  },

  async lookup(): Promise<ClassLookup[]> {
    return api.get<ClassLookup[]>(`/classes/lookup`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.classes.lookup],
    });
  },
};
