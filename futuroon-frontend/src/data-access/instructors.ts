"use server";

import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { type ActionFormResult, ApiError } from "@/lib/api-client";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import type { LessonJournalFormData } from "@/lib/validations/schemas";
import { instrutorService } from "@/services/instructor-service";

export async function getInstructors(): Promise<
  ActionResult<InstructorsLookup[]>
> {
  try {
    const instructors = await instrutorService.list();

    return { success: true, data: instructors };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorsDirectory(
  params?: InstructorDirectorySearchParams,
): Promise<ActionResult<PaginatedInstructors>> {
  try {
    const instructors = await instrutorService.listDirectory(params);

    return { success: true, data: instructors };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorDetails(
  id: string,
): Promise<ActionResult<InstructorDetails>> {
  try {
    const instructor = await instrutorService.getDirectoryById(id);

    return { success: true, data: instructor };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorStats(): Promise<
  ActionResult<InstructorStats>
> {
  try {
    const stats = await instrutorService.getStats();

    return { success: true, data: stats };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorClasses(): Promise<
  ActionResult<InstructorClass[]>
> {
  try {
    const classes = await instrutorService.getClasses();

    return { success: true, data: classes };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorClass(): Promise<
  ActionResult<InstructorClass[]>
> {
  try {
    const classes = await instrutorService.getClasses();

    return { success: true, data: classes };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createJournalClass(
  classId: string,
  data: LessonJournalFormData,
): Promise<ActionFormResult<InstructorJournal, LessonJournalFormData>> {
  try {
    const journal = await instrutorService.createJounal(classId, data);
    revalidateTag(cacheTags.instructors.dashboard, "max");
    revalidateTag(cacheTags.instructors.classes, "max");
    revalidateTag(cacheTags.instructors.classById(classId), "max");
    revalidateTag(cacheTags.instructors.classJournals(classId), "max");
    if (journal.id) {
      revalidateTag(cacheTags.instructors.journalById(journal.id), "max");
    }
    revalidatePath(`/painel/instrutor/turmas/${classId}/diario`);

    return { success: true, data: journal };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        success: false,
        message: error.message,
        errors: error.errors as ActionFormResult<
          InstructorJournal,
          LessonJournalFormData
        > extends { success: false }
          ? ActionFormResult<InstructorJournal, LessonJournalFormData>["errors"]
          : never,
      };
    }

    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorSchoolClass(
  id: string,
): Promise<ActionResult<InstructorSchoolClass>> {
  try {
    const schoolClass = await instrutorService.getSchoolClass(id);

    return { success: true, data: schoolClass };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function registerAssessment(
  classId: string,
  data: Assessment,
): Promise<ActionResult<Assessment>> {
  try {
    const assessment = await instrutorService.registerAssessment(classId, data);
    revalidateTag(cacheTags.instructors.dashboard, "max");
    revalidateTag(cacheTags.instructors.classById(classId), "max");
    revalidatePath(`/painel/instrutor/turmas/${classId}`);

    return { success: true, data: assessment };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getClassAssessments(
  classId: string,
): Promise<ActionResult<Assessment[]>> {
  try {
    const assessments = await instrutorService.getClassAssessments(classId);

    return { success: true, data: assessments };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function submitGrades(
  classId: string,
  assessmentId: string,
  grades: Array<{ enrollmentId: string; score: number; feedback?: string }>,
): Promise<ActionResult<void>> {
  try {
    await instrutorService.submitGrades(assessmentId, grades);
    revalidateTag(cacheTags.instructors.classById(classId), "max");
    revalidatePath(`/painel/instrutor/turmas/${classId}`);

    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorClassJournals(
  classId: string,
): Promise<ActionResult<InstructorJournalListItem[]>> {
  try {
    const journals = await instrutorService.getClassJournals(classId);

    return { success: true, data: journals };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInstructorJournalById(
  journalId: string,
): Promise<ActionResult<InstructorJournalDetails>> {
  try {
    const journal = await instrutorService.getJournalById(journalId);

    return { success: true, data: journal };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getAssessmentGrades(
  assessmentId: string,
): Promise<ActionResult<AssessmentGrade[]>> {
  try {
    const grades = await instrutorService.getAssessmentGrades(assessmentId);

    return { success: true, data: grades };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
