import { api } from "@/lib/api-client";
import type { EditLessonFormData } from "@/lib/validations/schemas";

export const lessonService = {
  async edit(id: string, data: EditLessonFormData): Promise<Lesson> {
    return api.put<Lesson, EditLessonFormData>(`/lessons/${id}`, data);
  },
};
