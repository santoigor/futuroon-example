"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createCourse, updateCourse } from "@/data-access/course";
import { registerTag } from "@/data-access/tag";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import type { NewSyllabus, SyllabusFormData } from "@/lib/validations/schemas";
import { courseService } from "@/services/course-service";
import { syllabusService } from "@/services/syllabus-service";
import { tagService } from "@/services/tag-service";
import "server-only";

/**
 * Na interface o CourseTag é apresentado como "Curso" e o Course como
 * "Módulo": um Curso agrupa vários Módulos, e cada Módulo tem uma Ementa.
 * O campo é opcional, então ausência de curso apenas mantém o módulo como está.
 */
async function resolveCourseTagId(
  data: SyllabusFormData,
): Promise<number | undefined> {
  if (data.courseTagId) {
    return data.courseTagId;
  }

  if (!data.courseTagName?.trim()) {
    return undefined;
  }

  const normalizedTagName = data.courseTagName.trim();
  const existingTags = await tagService.list();
  const existingTag = existingTags.find(
    (tag) => tag.name.trim().toLowerCase() === normalizedTagName.toLowerCase(),
  );

  if (existingTag) {
    return existingTag.id;
  }

  const result = await registerTag({ name: normalizedTagName });

  if (!result.success) {
    throw new Error(result.message || "Erro ao criar curso");
  }

  return result.data.id;
}

async function buildSyllabusPayload(
  data: SyllabusFormData,
): Promise<NewSyllabus> {
  let courseId = data.courseId;
  const courseTagId = await resolveCourseTagId(data);
  const tagIds = courseTagId ? [courseTagId] : [];

  if (!courseId) {
    if (!data.courseName) {
      throw new Error("Informe o módulo (selecione ou digite um novo)");
    }

    const normalizedCourseName = data.courseName.trim();
    const existingCourses = await courseService.lookup();
    const existingCourse = existingCourses.find(
      (course) =>
        course.name.trim().toLowerCase() === normalizedCourseName.toLowerCase(),
    );

    if (existingCourse) {
      courseId = existingCourse.id;
      await linkCourseTag(courseId, existingCourse.name, courseTagId);
    } else {
      // If the course does not exist yet, create it through the centralized
      // course action so cache invalidation stays consistent.
      const result = await createCourse({
        name: normalizedCourseName,
        tagIds,
      });

      if (!result.success) {
        throw new Error(result.message || "Erro ao criar módulo");
      }

      courseId = result.data.id;
    }
  } else if (courseTagId) {
    const selectedCourse = (await courseService.lookup()).find(
      (course) => course.id === courseId,
    );

    if (selectedCourse) {
      await linkCourseTag(courseId, selectedCourse.name, courseTagId);
    }
  }

  return {
    title: data.title,
    description: data.description,
    totalHours: data.totalHours,
    courseId: courseId as number,
    objectives: data.objectives.map((goal) => goal.value),
    lessons: data.lessons,
  };
}

/**
 * O update de curso substitui os vínculos, então só é chamado quando há um
 * curso informado — sem isso, salvar a ementa apagaria o vínculo existente.
 */
async function linkCourseTag(
  courseId: number,
  courseName: string,
  courseTagId?: number,
): Promise<void> {
  if (!courseTagId) {
    return;
  }

  const result = await updateCourse(String(courseId), {
    name: courseName,
    tagIds: [courseTagId],
  });

  if (!result.success) {
    throw new Error(result.message || "Erro ao vincular o curso ao módulo");
  }
}

export async function registerSyllabuses(
  data: SyllabusFormData,
): Promise<ActionResult<NewSyllabus>> {
  try {
    const syllabuses = await syllabusService.create(
      await buildSyllabusPayload(data),
    );
    revalidateTag(cacheTags.syllabuses.list, "max");
    revalidateTag(cacheTags.syllabuses.lookup, "max");
    revalidatePath("/painel/coordenador/turmas/nova");
    revalidatePath("/painel/coordenador/ementas");

    return { success: true, data: syllabuses };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateSyllabus(
  syllabusId: string,
  data: SyllabusFormData,
): Promise<ActionResult<NewSyllabus>> {
  try {
    const syllabuses = await syllabusService.update(
      syllabusId,
      await buildSyllabusPayload(data),
    );
    revalidateTag(cacheTags.syllabuses.list, "max");
    revalidateTag(cacheTags.syllabuses.lookup, "max");
    revalidateTag(cacheTags.syllabuses.byId(syllabusId), "max");
    revalidatePath("/painel/coordenador/ementas");
    revalidatePath(`/painel/coordenador/ementas/${syllabusId}`);

    return { success: true, data: syllabuses };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function editOrCreateSyllabuses(
  syllabusId: string | undefined,
  data: SyllabusFormData,
): Promise<ActionResult<NewSyllabus>> {
  try {
    return syllabusId
      ? updateSyllabus(syllabusId, data)
      : registerSyllabuses(data);
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getSyllabuses(
  params?: SearchParams,
): Promise<ActionResult<PaginatedSyllabusesResponse>> {
  try {
    const syllabuses = await syllabusService.getSyllabuses(params);

    return { success: true, data: syllabuses };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getSyllabusById(
  id: string,
): Promise<ActionResult<DetailedSyllabus>> {
  try {
    const syllabuses = await syllabusService.getSyllabusById(id);
    return { success: true, data: syllabuses };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getSyllabusLookup(): Promise<
  ActionResult<SyllabusLookup[]>
> {
  try {
    const lookup = await syllabusService.getLookup();
    return { success: true, data: lookup };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function deleteSyllabus(
  id: string,
): Promise<ActionResult<DetailedSyllabus>> {
  try {
    const syllabuses = await syllabusService.deleteSyllabuses(id);
    revalidateTag(cacheTags.syllabuses.list, "max");
    revalidateTag(cacheTags.syllabuses.lookup, "max");
    revalidateTag(cacheTags.syllabuses.byId(id), "max");
    revalidatePath("/painel/coordenador/ementas");

    return { success: true, data: syllabuses };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function registerSyllabusAssessment(
  syllabusId: string,
  data: Assessment,
): Promise<ActionResult<Assessment>> {
  try {
    const assessment = await syllabusService.registerAssessment(
      syllabusId,
      data,
    );

    return { success: true, data: assessment };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
