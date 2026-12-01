import { api } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";

/**
 * Service para gestão de tags de cursos.
 * Conecta com os endpoints do CourseTagsController no NestJS.
 */
export const tagService = {
  /**
   * GET /course-tags
   * Lista todas as tags disponíveis.
   */
  async list(): Promise<CourseTagResponseDto[]> {
    return api.get<CourseTagResponseDto[]>("/course-tags", undefined, {
      cache: "force-cache",
      tags: [cacheTags.tags.list],
    });
  },

  /**
   * POST /course-tags
   * Cria uma nova tag para categorização de cursos.
   */
  async create(data: CreateCourseTagDto): Promise<CourseTagResponseDto> {
    return api.post<CourseTagResponseDto, CreateCourseTagDto>(
      "/course-tags",
      data,
    );
  },

  /**
   * DELETE /course-tags/{id}
   * Remove uma tag pelo ID numérico.
   */
  async delete(id: number): Promise<void> {
    return api.delete(`/course-tags/${id}`);
  },
};
