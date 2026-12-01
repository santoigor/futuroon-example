import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";
import type { NewSyllabus } from "@/lib/validations/schemas";

export const syllabusService = {
  async getSyllabuses(
    params?: SearchParams,
  ): Promise<PaginatedSyllabusesResponse> {
    return api.get<PaginatedSyllabusesResponse>("/syllabuses", params, {
      cache: "force-cache",
      tags: [cacheTags.syllabuses.list],
    });
  },

  async create(data: NewSyllabus): Promise<NewSyllabus> {
    return api.post<NewSyllabus, NewSyllabus>("/syllabuses", data);
  },

  async update(id: string, data: NewSyllabus): Promise<NewSyllabus> {
    return api.put<NewSyllabus, NewSyllabus>(`/syllabuses/${id}`, data);
  },

  async getSyllabusById(id: string): Promise<DetailedSyllabus> {
    return api.get<DetailedSyllabus>(`/syllabuses/${id}`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.syllabuses.byId(id)],
    });
  },

  async getLookup(): Promise<SyllabusLookup[]> {
    return api.get<SyllabusLookup[]>(`/syllabuses/lookup`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.syllabuses.lookup],
    });
  },

  async deleteSyllabuses(id: string): Promise<DetailedSyllabus> {
    return api.delete<DetailedSyllabus>(`/syllabuses/${id}`);
  },

  async registerAssessment(id: string, data: Assessment): Promise<Assessment> {
    return api.post<Assessment, Assessment>(
      `/syllabuses/${id}/assessments`,
      data,
    );
  },
};
