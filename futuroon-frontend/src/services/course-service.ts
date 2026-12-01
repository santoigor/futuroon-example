import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

export const courseService = {
  async list(): Promise<CourseResponseDto[]> {
    return api.get<CourseResponseDto[]>("/courses", undefined, {
      cache: "force-cache",
      tags: [cacheTags.courses.list],
    });
  },

  async getById(id: string): Promise<CourseResponseDto> {
    return api.get<CourseResponseDto>(`/courses/${id}`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.courses.byId(id)],
    });
  },

  async create(data: CreateCourseDto): Promise<CourseResponseDto> {
    return api.post<CourseResponseDto, CreateCourseDto>("/courses", data);
  },

  async update(id: string, data: UpdateCourseDto): Promise<CourseResponseDto> {
    return api.put<CourseResponseDto, UpdateCourseDto>(`/courses/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/courses/${id}`);
  },

  async lookup(): Promise<Course[]> {
    return api.get<Course[]>(`/courses/lookup`, undefined, {
      cache: "force-cache",
      tags: [cacheTags.courses.lookup, cacheTags.lookup.all],
    });
  },
};
