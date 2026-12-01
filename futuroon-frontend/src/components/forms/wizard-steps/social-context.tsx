"use client";

import { AlertCircle } from "lucide-react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { handlePhoneMask } from "@/lib/helpers/masks";
import type { registerStudentFormData } from "@/lib/validations/schemas";

interface SocialContextProps {
  register: UseFormRegister<registerStudentFormData>;
  errors: FieldErrors<registerStudentFormData>;
}

export function SocialContext({ register, errors }: SocialContextProps) {
  return (
    <div className="space-y-2">
      <div className="text-center mb-1">
        <h3 className="font-semibold text-base">Contexto Social</h3>
        <p className="text-xs text-muted-foreground">
          Informações de responsável e contato de emergência
        </p>
      </div>

      {/* Responsável */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-sm">Responsável</h4>
          <span className="text-xs text-muted-foreground">
            (se menor de idade)
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <FormField
            label="Nome do Responsável"
            placeholder="Nome completo"
            error={errors.responsableName?.message}
            {...register("responsableName")}
          />

          <FormField
            label="Parentesco"
            placeholder="Ex: Pai, Mãe, Tutor"
            error={errors.responsableRelationship?.message}
            {...register("responsableRelationship")}
          />

          <FormField
            label="Telefone"
            placeholder="(00) 00000-0000"
            error={errors.responsablePhone?.message}
            {...register("responsablePhone", {
              onChange: (e) => {
                e.target.value = handlePhoneMask(e.target.value);
              },
            })}
          />

          <FormField
            label="Email"
            type="email"
            placeholder="email@exemplo.com"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>
      </div>

      {/* Contato de Emergência */}
      <div className="space-y-2 pt-1.5 border-t">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <h4 className="font-semibold text-sm">Contato de Emergência</h4>
          <span className="text-xs text-destructive">(obrigatório)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <FormField
            label={"Nome "}
            placeholder="Nome completo"
            error={errors.contactName?.message}
            {...register("contactName")}
          />

          <FormField
            label={"Telefone "}
            placeholder="(00) 00000-0000"
            error={errors.contactPhone?.message}
            {...register("contactPhone", {
              onChange: (e) => {
                e.target.value = handlePhoneMask(e.target.value);
              },
            })}
          />

          <FormField
            label={"Parentesco "}
            placeholder="Ex: Irmão, Tio, Amigo"
            error={errors.contactRelationship?.message}
            {...register("contactRelationship")}
          />
        </div>
      </div>
    </div>
  );
}
