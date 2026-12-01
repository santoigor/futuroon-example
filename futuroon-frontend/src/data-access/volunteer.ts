"use server";

import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import type { RegisterVolunteerFormInput } from "@/lib/validations/volunteer";
import { volunteerService } from "@/services/volunteer-service";

function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function normalizeZipCode(value: string): string {
  const digits = onlyDigits(value);

  if (digits.length === 8) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }

  return value;
}

function transformVolunteerData(
  data: RegisterVolunteerFormInput,
): CreatePublicVolunteerDto {
  return {
    personalInformation: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      birthDate: data.birthDate,
      genderIdentityId: data.genderIdentityId,
      ethnicityId: data.ethnicityId,
      cpf: onlyDigits(data.cpf),
      address: {
        zipCode: normalizeZipCode(data.address.zipCode),
        street: data.address.street,
        number: data.address.number,
        complement: data.address.complement || "",
        neighborhood: data.address.neighborhood,
        city: data.address.city,
        state: data.address.state.toUpperCase(),
      },
    },
    volunteerProfile: {
      areaOfInterest: data.areaOfInterest,
      motivation: data.motivation,
      skills: data.skills,
      availability: data.availability,
      hasExperience: data.hasExperience,
      source: data.source,
    },
  };
}

export async function registerVolunteerPublic(
  data: RegisterVolunteerFormInput,
): Promise<ActionResult<VolunteerPublicRegistrationResponseDto>> {
  try {
    const payload = transformVolunteerData(data);
    const result = await volunteerService.registerPublic(payload);
    revalidateTag(cacheTags.volunteers.list, "max");
    revalidatePath("/painel/admin/voluntarios");

    return { success: true, data: result };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getVolunteers(
  params?: VolunteerListSearchParams,
): Promise<ActionResult<PaginatedVolunteersResponseDto>> {
  try {
    const volunteers = await volunteerService.getVolunteers(params);

    return { success: true, data: volunteers };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function updateVolunteerStatus(
  id: string,
  status: VolunteerListStatus,
): Promise<ActionResult<void>> {
  try {
    await volunteerService.updateVolunteerStatus(id, status);
    revalidateTag(cacheTags.volunteers.list, "max");
    revalidateTag(cacheTags.volunteers.byId(id), "max");
    revalidatePath("/painel/admin/voluntarios");

    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
