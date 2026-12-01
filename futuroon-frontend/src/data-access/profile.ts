"use server";
import "server-only";
import { revalidateTag } from "next/cache";
import { cacheTags } from "@/lib/constants/cache-tags";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { profileService } from "@/services/profile-service";

export async function getMyProfileData() {
  try {
    const profile = await profileService.getMyProfile();
    return { success: true, data: profile };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function createProfile(
  data: CreatePersonalInformationRequestDto,
): Promise<ActionResult<PersonalInformationResponseDto>> {
  try {
    const newProfile = await profileService.createProfile(data);
    revalidateTag(cacheTags.profile.me, "max");

    return { success: true, data: newProfile };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}
