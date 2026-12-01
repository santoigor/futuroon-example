"use server";

import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { courseService } from "@/services/course-service";

export async function getCourses(): Promise<ActionResult<CourseResponseDto[]>> {
  try {
    const courses = await courseService.list();
    return { success: true, data: courses };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getCoursesLookup(): Promise<ActionResult<Course[]>> {
  try {
    const data = await courseService.lookup();
    return { success: true, data };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createCourse(
  data: CreateCourseDto,
): Promise<ActionResult<CourseResponseDto>> {
  try {
    const curso = await courseService.create(data);
    revalidateTag(cacheTags.courses.list, "max");
    revalidateTag(cacheTags.courses.lookup, "max");
    revalidateTag(cacheTags.classes.list, "max");
    revalidatePath("/painel/coordenador/turmas");

    return { success: true, data: curso };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateCourse(
  id: string,
  data: UpdateCourseDto,
): Promise<ActionResult<CourseResponseDto>> {
  try {
    const course = await courseService.update(id, data);
    revalidateTag(cacheTags.courses.list, "max");
    revalidateTag(cacheTags.courses.lookup, "max");
    revalidateTag(cacheTags.courses.byId(id), "max");
    revalidateTag(cacheTags.classes.list, "max");
    revalidatePath("/painel/coordenador/turmas");

    return { success: true, data: course };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function deletarCurso(id: string): Promise<ActionResult<void>> {
  try {
    const data = await courseService.delete(id);
    revalidateTag(cacheTags.courses.list, "max");
    revalidateTag(cacheTags.courses.lookup, "max");
    revalidateTag(cacheTags.courses.byId(id), "max");
    revalidatePath("/painel/coordenador/turmas");

    return { success: true, data };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
