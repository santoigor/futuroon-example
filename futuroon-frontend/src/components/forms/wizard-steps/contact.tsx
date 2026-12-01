"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { searchAddressByCEP } from "@/data-access/address";
import { handleCepMask } from "@/lib/helpers/masks";
import { STATES } from "@/lib/helpers/states";
import { cn } from "@/lib/utils";
import type { registerStudentFormData } from "@/lib/validations/schemas";

interface ContactProps {
  register: UseFormRegister<registerStudentFormData>;
  errors: FieldErrors<registerStudentFormData>;
  watch: UseFormWatch<registerStudentFormData>;
  setValue: UseFormSetValue<registerStudentFormData>;
}

export function Contact({ register, errors, watch, setValue }: ContactProps) {
  const stateValue = watch("state");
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
      setValue("street", result.data.street);
      setValue("neighborhood", result.data.neighborhood);
      setValue("city", result.data.city);
      setValue("state", result.data.state);
    }

    setIsLoadingAddress(false);
  };

  return (
    <div className="space-y-2">
      <div className="text-center mb-1">
        <h3 className="font-semibold text-base">Onde você mora?</h3>
        <p className="text-xs text-muted-foreground">
          Precisamos do seu endereço completo
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="space-y-2">
          <Label htmlFor="student-zip-code">CEP *</Label>
          <div className="relative">
            <Input
              id="student-zip-code"
              placeholder="00000-000"
              className={cn(
                (errors.zipCode?.message || addressError) && "border-red-500!",
                isLoadingAddress && "pr-10",
              )}
              {...register("zipCode", {
                onChange: (e) => {
                  e.target.value = handleCepMask(e.target.value);
                  searchAddress(e.target.value);
                },
              })}
            />

            {isLoadingAddress && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>

          {(errors.zipCode?.message || addressError) && (
            <p className="text-xs text-red-500">
              {errors.zipCode?.message || addressError}
            </p>
          )}
        </div>

        <FormField
          label="Rua *"
          placeholder="Nome da rua"
          error={errors.street?.message}
          disabled={isLoadingAddress}
          {...register("street")}
        />

        <FormField
          label="Número *"
          placeholder="123"
          error={errors.number?.message}
          disabled={isLoadingAddress}
          {...register("number")}
        />

        <FormField
          label="Complemento"
          placeholder="Apto, Bloco, etc. (opcional)"
          error={errors.complement?.message}
          disabled={isLoadingAddress}
          {...register("complement")}
        />

        <FormField
          label="Bairro *"
          placeholder="Nome do bairro"
          error={errors.neighborhood?.message}
          disabled={isLoadingAddress}
          {...register("neighborhood")}
        />

        <FormField
          label="Cidade *"
          placeholder="Nome da cidade"
          error={errors.city?.message}
          disabled={isLoadingAddress}
          {...register("city")}
        />

        <FormSelect
          label="Estado *"
          placeholder="Selecione o estado"
          error={errors.state?.message}
          value={stateValue || ""}
          onValueChange={(value) => {
            setValue("state", value);
          }}
          options={STATES}
        />
      </div>
    </div>
  );
}
