"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import type { registerStudentFormData } from "@/lib/validations/schemas";

interface HealthDataProps {
  register: UseFormRegister<registerStudentFormData>;
  errors: FieldErrors<registerStudentFormData>;
}

export function HealthData({ register, errors }: HealthDataProps) {
  return (
    <div className="space-y-2">
      <div className="text-center mb-1">
        <h3 className="font-semibold text-base">Informações de Saúde</h3>
        <p className="text-xs text-muted-foreground">
          Ajude-nos a cuidar melhor de você
        </p>
      </div>

      {/* Informações de Saúde */}
      <div className="space-y-2">
        <div className="space-y-2">
          <FormField
            label="Alergias"
            error={errors.allergies?.message as string | undefined}
            hasError={!!errors.allergies}
            placeholder="Descreva se possui alguma alergia (opcional)"
            {...register("allergies")}
          />
          <p className="text-xs text-muted-foreground">
            Ex: Alergia a medicamentos, alimentos, pólen, etc.
          </p>
        </div>

        <div className="space-y-2">
          <FormField
            label="Deficiências ou Necessidades Especiais"
            error={errors.disability?.message as string | undefined}
            hasError={!!errors.disability}
            placeholder="Descreva se possui alguma deficiência ou necessidade especial (opcional)"
            {...register("disability")}
          />
          <p className="text-xs text-muted-foreground">
            Ex: Deficiência visual, auditiva, mobilidade reduzida, autismo, etc.
          </p>
        </div>
      </div>
    </div>
  );
}
