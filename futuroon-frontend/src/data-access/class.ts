"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { ApiError } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import type { ClassFormData } from "@/lib/validations/schemas";
import { classesService } from "@/services/classes-service";
import { courseService } from "@/services/course-service";
import "server-only";

type ClassCourseSetupInput = {
  existingCourseId?: number;
  newCourseName?: string;
};

async function ensureCourseSetup(
  courseSetup?: ClassCourseSetupInput,
): Promise<void> {
  if (!courseSetup) {
    return;
  }

  if (courseSetup.existingCourseId) {
    return;
  }

  const courseName = courseSetup.newCourseName?.trim();

  if (!courseName) {
    return;
  }

  const courses = await courseService.lookup();
  const existingCourse = courses.find(
    (course) => course.name.trim().toLowerCase() === courseName.toLowerCase(),
  );

  if (existingCourse) {
    return;
  }

  await courseService.create({
    name: courseName,
    tagIds: [],
  });

  revalidateTag(cacheTags.courses.list, "max");
  revalidateTag(cacheTags.courses.lookup, "max");
}

function revalidateClassMutationTags(classId?: string): void {
  revalidateTag(cacheTags.classes.list, "max");
  revalidateTag(cacheTags.classes.recent, "max");
  revalidateTag(cacheTags.classes.lookup, "max");
  revalidateTag(cacheTags.coordinator.dashboard, "max");
  revalidateTag(cacheTags.coordinator.demographics, "max");

  revalidateTag(cacheTags.instructors.classes, "max");
  revalidateTag(cacheTags.instructors.directory, "max");

  if (classId) {
    revalidateTag(cacheTags.classes.byId(classId), "max");
    revalidateTag(cacheTags.classes.students(classId), "max");
    revalidateTag(cacheTags.instructors.classById(classId), "max");
  }

  revalidatePath("/painel/coordenador/turmas");
  revalidatePath("/painel/coordenador/metricas");
  revalidatePath("/painel/coordenador/relatorios");
  revalidatePath("/painel/coordenador/instrutores");
}

export async function enrollStudentInClass(
  classId: string,
  data: EnrollStudentInClass,
): Promise<ActionResult<void>> {
  try {
    const enrolled = await classesService.enrollInClass(classId, data);
    revalidateClassMutationTags(classId);
    revalidateTag(cacheTags.students.list, "max");

    return { success: true, data: enrolled };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getClasses(
  params?: SearchParams,
): Promise<ActionResult<PaginatedClasses>> {
  try {
    const classes = await classesService.list(params);
    return { success: true, data: classes };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getRecentClasses(): Promise<ActionResult<RecentClass[]>> {
  try {
    const recentClasses = await classesService.getRecent();
    return { success: true, data: recentClasses };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getLookup(): Promise<ActionResult<ClassLookup[]>> {
  try {
    const data = await classesService.lookup();
    return { success: true, data };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getClassById(
  id: string,
): Promise<ActionResult<DetailedClass>> {
  try {
    const detailedClass = await classesService.getById(id);
    return { success: true, data: detailedClass };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getStudentsInClass(
  id: string,
): Promise<ActionResult<Student[]>> {
  try {
    const students = await classesService.getStudents(id);
    return { success: true, data: students.students };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createClass(
  data: ClassFormData,
): Promise<ActionResult<ClassFormData>> {
  try {
    const createdClass = await classesService.create(data);
    revalidateClassMutationTags();

    return { success: true, data: createdClass };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function editClass(
  id: string,
  data: ClassFormData,
): Promise<ActionResult<ClassFormData>> {
  try {
    const createdClass = await classesService.edit(id, data);
    revalidateClassMutationTags(id);

    return { success: true, data: createdClass };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateClassStatus(
  id: string,
  status: ClassStatus,
): Promise<ActionResult<ClassFormData>> {
  try {
    const createdClass = await classesService.updateStatus(id, status);
    revalidateClassMutationTags(id);

    return { success: true, data: createdClass };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function deleteClass(
  id: string,
  confirm = false,
): Promise<ActionResult<ClassDeletionOutcome>> {
  try {
    await classesService.deleteClass(id, confirm);
    revalidateClassMutationTags(id);
    revalidateTag(cacheTags.students.list, "max");

    return { success: true, data: { deleted: true } };
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 409) {
      return {
        success: true,
        data: { deleted: false, confirmationMessage: error.message },
      };
    }

    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createOrEditClass(
  data: ClassFormData,
  toEdit?: SchoolClass,
  courseSetup?: ClassCourseSetupInput,
): Promise<ActionResult<ClassFormData>> {
  await ensureCourseSetup(courseSetup);

  const edit = !!toEdit;

  if (edit) return await editClass(toEdit.id, data);

  return await createClass(data);
}
