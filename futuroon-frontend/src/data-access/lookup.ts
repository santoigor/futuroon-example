"use server";

import "server-only";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { lookupService } from "@/services/lookup-service";

export async function getEthnicRacialOptions(): Promise<
  ActionResult<EthnicRacialResponseDto[]>
> {
  try {
    const options = await lookupService.getEthnicRacialOptions();
    return { success: true, data: options };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getGenderIdentities(): Promise<
  ActionResult<GenderIdentityResponseDto[]>
> {
  try {
    const identities = await lookupService.getGenderIdentities();
    return { success: true, data: identities };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getSexualOrientations(): Promise<
  ActionResult<SexualOrientationResponseDto[]>
> {
  try {
    const orientations = await lookupService.getSexualOrientations();
    return { success: true, data: orientations };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function getEducationalLevels(): Promise<
  ActionResult<EducationalLevelResponseDto[]>
> {
  try {
    const levels = await lookupService.getEducationalLevels();

    return { success: true, data: levels };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}
