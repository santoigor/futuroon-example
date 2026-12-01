"use server";

import "server-only";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { addressService } from "@/services/address-service";

export async function searchAddressByCEP(
  cep: string,
): Promise<ActionResult<AddressData>> {
  try {
    const addressData = await addressService.getAddressByCEP(cep);
    return { success: true, data: addressData };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error) };
  }
}
