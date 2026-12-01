"use server";

import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import {
  type Role,
  type UserFormData,
  userSchema,
} from "@/lib/validations/user";
import { userService } from "@/services/user-service";

function revalidateInstructorTags(): void {
  revalidateTag(cacheTags.instructors.list, "max");
  revalidateTag(cacheTags.instructors.directory, "max");
  revalidatePath("/painel/coordenador/instrutores");
}

export async function getPendingUsers(): Promise<ActionResult<User[]>> {
  try {
    const users = await userService.getPending();
    return { success: true, data: users };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getUsers(): Promise<ActionResult<User[]>> {
  try {
    const users = await userService.list();
    return { success: true, data: users };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getVolunteers(
  params?: SearchParams,
): Promise<ActionResult<PaginatedResponse<User> | User[]>> {
  try {
    const volunteers = await userService.getVolunteers(params);
    return { success: true, data: volunteers };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getUserById(id: string): Promise<ActionResult<User>> {
  try {
    const user = await userService.getById(id);
    return { success: true, data: user };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function resetUserPassword(
  id: string,
): Promise<ActionResult<InviteResponse>> {
  try {
    const reseted = await userService.resetPassword(id);
    revalidateTag(cacheTags.users.byId(id), "max");
    revalidateTag(cacheTags.users.list, "max");

    return {
      success: true,
      data: reseted,
    };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createUser(
  data: UserFormData,
): Promise<ActionResult<InviteResponse>> {
  const parsed = userSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message,
    };
  }

  try {
    const coordenador = await userService.create(parsed.data);
    revalidateTag(cacheTags.users.list, "max");
    revalidateTag(cacheTags.users.pending, "max");
    revalidateTag(cacheTags.coordinator.list, "max");
    revalidateInstructorTags();
    revalidatePath("/painel/admin/usuarios");

    return { success: true, data: coordenador };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function deleteUser(id: string): Promise<ActionResult> {
  try {
    const data = await userService.delete(id);
    revalidateTag(cacheTags.users.list, "max");
    revalidateTag(cacheTags.users.byId(id), "max");
    revalidateInstructorTags();
    revalidatePath("/painel/admin/usuarios");

    return { success: true, data };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateUserStatus(
  id: string,
): Promise<ActionResult<User>> {
  try {
    const updated = await userService.updateStatus(id);

    revalidateTag(cacheTags.users.list, "max");
    revalidateTag(cacheTags.users.byId(id), "max");
    revalidateInstructorTags();
    revalidatePath("/painel/admin/usuarios");

    return { success: true, data: updated };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateUserRoles(
  id: string,
  roles: Role[],
): Promise<ActionResult<User>> {
  if (roles.length === 0) {
    return {
      success: false,
      message: "Selecione pelo menos um papel",
    };
  }

  try {
    const updated = await userService.updateRoles(id, roles);

    revalidateTag(cacheTags.users.list, "max");
    revalidateTag(cacheTags.users.byId(id), "max");
    revalidateInstructorTags();
    revalidatePath("/painel/admin/usuarios");

    return { success: true, data: updated };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
