import { Loader2 } from "lucide-react";
import { useState } from "react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { searchAddressByCEP } from "@/data-access/address";
import { handleCepMask } from "@/lib/helpers/masks";
import { cn } from "@/lib/utils";
import type { RegisterVolunteerFormInput } from "@/lib/validations/volunteer";

interface AddressStepProps {
  register: UseFormRegister<RegisterVolunteerFormInput>;
  setValue: UseFormSetValue<RegisterVolunteerFormInput>;
  errors: FieldErrors<RegisterVolunteerFormInput>;
  clearRootError: () => void;
}

export function AddressStep({
  register,
  setValue,
  errors,
  clearRootError,
}: AddressStepProps) {
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [addressError, setAddressError] = useState<string | undefined>();

  const searchAddress = async (zipCodeValue: string) => {
    if (!zipCodeValue || zipCodeValue.replace(/\D/g, "").length !== 8) {
      setAddressError(undefined);
      return;
    }

    setIsLoadingAddress(true);
    setAddressError(undefined);

    const result = await searchAddressByCEP(zipCodeValue);

    if (result.success && result.data) {
      setValue("address.street", result.data.street, { shouldValidate: true });
      setValue("address.neighborhood", result.data.neighborhood, {
        shouldValidate: true,
      });
      setValue("address.city", result.data.city, { shouldValidate: true });
      setValue("address.state", result.data.state, { shouldValidate: true });
    } else {
      setAddressError(result.message);
    }

    setIsLoadingAddress(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="volunteer-address-zip-code">CEP</Label>
        <div className="relative">
          <Input
            id="volunteer-address-zip-code"
            placeholder="00000-000"
            className={cn(
              (errors.address?.zipCode?.message || addressError) &&
                "border-red-500!",
              isLoadingAddress && "pr-10",
            )}
            {...register("address.zipCode", {
              onChange: (event) => {
                event.target.value = handleCepMask(event.target.value);
                clearRootError();
                searchAddress(event.target.value);
              },
            })}
          />

          {isLoadingAddress && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>

        {(errors.address?.zipCode?.message || addressError) && (
          <p className="text-xs text-red-500">
            {errors.address?.zipCode?.message || addressError}
          </p>
        )}
      </div>

      <FormField
        label="Rua"
        placeholder="Rua das Flores"
        error={errors.address?.street?.message}
        disabled={isLoadingAddress}
        {...register("address.street", { onChange: clearRootError })}
      />

      <FormField
        label="Numero"
        placeholder="100"
        error={errors.address?.number?.message}
        disabled={isLoadingAddress}
        {...register("address.number", { onChange: clearRootError })}
      />

      <FormField
        label="Complemento"
        placeholder="Apto 201"
        error={errors.address?.complement?.message}
        disabled={isLoadingAddress}
        {...register("address.complement", { onChange: clearRootError })}
      />

      <FormField
        label="Bairro"
        placeholder="Centro"
        error={errors.address?.neighborhood?.message}
        disabled={isLoadingAddress}
        {...register("address.neighborhood", { onChange: clearRootError })}
      />

      <FormField
        label="Cidade"
        placeholder="Niteroi"
        error={errors.address?.city?.message}
        disabled={isLoadingAddress}
        {...register("address.city", { onChange: clearRootError })}
      />

      <FormField
        label="Estado"
        placeholder="RJ"
        error={errors.address?.state?.message}
        disabled={isLoadingAddress}
        {...register("address.state", { onChange: clearRootError })}
      />
    </div>
  );
}
