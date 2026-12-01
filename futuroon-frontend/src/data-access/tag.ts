"use server";

import { revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { tagService } from "@/services/tag-service";
import "server-only";

export async function registerTag(
  data: CreateCourseTagDto,
): Promise<ActionResult<CourseTagResponseDto>> {
  try {
    const tag = await tagService.create(data);
    revalidateTag(cacheTags.tags.list, "max");
    revalidateTag(cacheTags.courses.list, "max");
    revalidateTag(cacheTags.courses.lookup, "max");

    return { success: true, data: tag };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "erro a cadastrar tag";

    return { success: false, message };
  }
}

export async function getTags(): Promise<ActionResult<Tag[]>> {
  try {
    const tags = await tagService.list();

    return { success: true, data: tags };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "erro a cadastrar tag";

    return { success: false, message };
  }
}
