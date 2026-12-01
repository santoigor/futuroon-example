"use server";

import { revalidateTag } from "next/cache";
import { type ActionFormResult, ApiError } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";
import type { EditLessonFormData } from "@/lib/validations/schemas";
import { lessonService } from "@/services/lesson-service";
import "server-only";

export async function editLesson(
  id: string,
  data: EditLessonFormData,
): Promise<ActionFormResult<Lesson, EditLessonFormData>> {
  try {
    const res = await lessonService.edit(id, data);
    revalidateTag(cacheTags.lessons.byId(id), "max");

    return { success: true, data: res };
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message: error.message,
        errors: error.errors as ActionFormResult<
          Lesson,
          EditLessonFormData
        > extends { success: false }
          ? ActionFormResult<Lesson, EditLessonFormData>["errors"]
          : never,
      };
    }

    return {
      success: false,
      message: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}
