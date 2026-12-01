"use server";

import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import type { registerStudentFormData } from "@/lib/validations/schemas";
import { studentService } from "@/services/student-service";

function revalidateStudentMutationTags(studentId?: string): void {
  revalidateTag(cacheTags.students.list, "max");
  revalidateTag(cacheTags.students.lookup, "max");
  revalidateTag(cacheTags.coordinator.dashboard, "max");
  revalidateTag(cacheTags.coordinator.demographics, "max");

  if (studentId) {
    revalidateTag(cacheTags.students.byId(studentId), "max");
    revalidateTag(cacheTags.students.academicProfile(studentId), "max");
    revalidateTag(cacheTags.students.notes(studentId), "max");
  }

  revalidatePath("/painel/coordenador/aluno");
  revalidatePath("/painel/coordenador/interessados/alunos");
  revalidatePath("/painel/coordenador/metricas");
  revalidatePath("/painel/coordenador/relatorios");
}

const transformStudentData = (
  data: registerStudentFormData,
): StudentPayload => {
  return {
    name: data.name,
    socialName: data.socialName || data.name,
    email: data.email || "",
    phone: data.phone,
    courseName: data.courseName,
    allergies: data.allergies || "Nenhuma",
    educationalLevelId: data.educationLevel,
    personalInformation: {
      cpf: data.cpf,
      birthDate: data.birthDate,
      disability: data.disability || "Nenhuma",
      ethnicityId: data.ethnicityId,
      genderIdentityId: data.genderIdentityId,
      sexualOrientationId: data.sexualOrientationId,
      address: {
        zipCode: data.zipCode,
        street: data.street,
        number: data.number,
        complement: data.complement || "",
        neighborhood: data.neighborhood,
        city: data.city,
        state: data.state,
      },
    },

    submittedDocuments: {
      identityCard: data.identityCard,
      proofOfResidence: data.proofOfResidence,
      proofOfSchooling: data.proofOfSchooling,
      other: data.other || "",
    },

    contacts: [
      {
        name: data.contactName,
        relationship: data.contactRelationship,
        phone: data.contactPhone,
        type: "Emergência",
      },
      ...(data.responsableName
        ? [
            {
              name: data.responsableName,
              relationship: data.responsableRelationship ?? "",
              phone: data.responsablePhone ?? "",
              type: "Responsável" as ContactType,
            },
          ]
        : []),
    ],
  };
};

/**
 * Cria um aluno interessado
 * Chama POST /students/interested
 */
export async function createInterested(
  data: Student,
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const student = await studentService.createInterested(data);
    revalidateStudentMutationTags(student.id);

    return { success: true, data: student };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createInterestedBatch(
  data: InterestedStudent[],
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const student = await studentService.createInterestedBatch({
      students: data,
    });

    revalidateStudentMutationTags();

    return { success: true, data: student };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

/**
 * Lista alunos com paginação e filtros
 * Chama GET /students
 */
export async function getStudents(
  params?: SearchParams,
): Promise<ActionResult<ListStudentsResponseDto>> {
  try {
    const students = await studentService.list(params);

    return { success: true, data: students };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getStudentsLookup(): Promise<
  ActionResult<StudentLookup[]>
> {
  try {
    const students = await studentService.lookup();

    return { success: true, data: students };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getInterestedStudents(
  params?: SearchParams,
): Promise<ActionResult<ListStudentsResponseDto>> {
  try {
    const interestedParams: SearchParams = {
      orderBy: "createdAt",
      status: "INTERESSADO",
      order: "desc",
      ...params,
    };

    const students = await studentService.list(interestedParams);

    return { success: true, data: students };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getStudentById(
  id: string,
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const student = await studentService.getById(id);
    return { success: true, data: student };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getStudentAcademicProfileById(
  id: string,
): Promise<ActionResult<StudentAcademicProfileResponseDto>> {
  try {
    const student = await studentService.getAcademicProfileById(id);
    return { success: true, data: student };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createStudentNote(
  id: string,
  data: CreateStudentNoteDto,
): Promise<ActionResult<CreateStudentNoteResponseDto>> {
  try {
    const note = await studentService.createNote(id, data);
    revalidateTag(cacheTags.students.notes(id), "max");
    revalidateTag(cacheTags.students.academicProfile(id), "max");
    revalidatePath(`/painel/coordenador/aluno/${id}`);

    return { success: true, data: note };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateStudent(
  id: string,
  data: UpdateStudentDto,
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const student = await studentService.update(id, data);
    revalidateStudentMutationTags(id);
    revalidatePath(`/painel/coordenador/aluno/${id}`);

    return { success: true, data: student };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateStudentStatus(
  id: string,
  status: StudentStatus,
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const student = await studentService.updateStatus(id, status);
    revalidateStudentMutationTags(id);
    revalidatePath(`/painel/coordenador/aluno/${id}`);

    return { success: true, data: student };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function enrollInterestedStudent(
  interestedId: string,
  data: StudentPayload,
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const enrolledStudent = await studentService.enrollInterestedStudent(
      interestedId,
      data,
    );
    revalidateStudentMutationTags(interestedId);
    revalidateTag(cacheTags.classes.list, "max");
    revalidateTag(cacheTags.classes.recent, "max");

    return { success: true, data: enrolledStudent };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function enrollNewStudent(
  data: StudentPayload,
): Promise<ActionResult<StudentResponseDto>> {
  try {
    const newStudent = await studentService.enrollStudent(data);
    revalidateStudentMutationTags(newStudent.id);
    revalidateTag(cacheTags.classes.list, "max");
    revalidateTag(cacheTags.classes.recent, "max");

    return {
      success: true,
      data: newStudent,
    };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function enrollStudent(
  data: registerStudentFormData,
  isExternal: boolean = false,
  interestedId?: string,
) {
  const mappedData = transformStudentData(data);

  if (isExternal && interestedId) {
    return await enrollInterestedStudent(interestedId, mappedData);
  }

  return await enrollNewStudent(mappedData);
}
