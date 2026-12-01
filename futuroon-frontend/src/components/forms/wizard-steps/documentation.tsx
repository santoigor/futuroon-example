"use client";

import { FileText } from "lucide-react";
import { useState } from "react";
import type {
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { FormCheckbox } from "@/components/ui/form-checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { registerStudentFormData } from "@/lib/validations/schemas";

interface DocumentationProps {
  register: UseFormRegister<registerStudentFormData>;
  setValue: UseFormSetValue<registerStudentFormData>;
  watch: UseFormWatch<registerStudentFormData>;
}

export function Documentation({
  register,
  setValue,
  watch,
}: DocumentationProps) {
  const [hasOtherDocument, setHasOtherDocument] = useState(false);

  return (
    <div className="space-y-2">
      <div className="text-center mb-1">
        <h3 className="font-semibold text-base">Quase lá!</h3>
        <p className="text-xs text-muted-foreground">
          Documentos e informações finais
        </p>
      </div>

      {/* Documentos Entregues */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          <h4 className="font-semibold text-sm">Documentos Entregues</h4>
          <span className="text-xs text-muted-foreground">
            (marque os que você já possui)
          </span>
        </div>
        <div className="space-y-2 pl-2">
          <FormCheckbox
            id="identityCard"
            label="Identidade (RG ou CNH)"
            checked={!!watch("identityCard")}
            onChange={(val) => setValue("identityCard", val)}
          />

          <FormCheckbox
            id="schoolCertificate"
            label="Comprovante de Escolaridade"
            checked={!!watch("proofOfSchooling")}
            onChange={(val) => setValue("proofOfSchooling", val)}
          />

          <FormCheckbox
            id="residenceCertificate"
            label="Comprovante de Residência"
            checked={!!watch("proofOfResidence")}
            onChange={(val) => setValue("proofOfResidence", val)}
          />

          <FormCheckbox
            id="otherDocument"
            label="Outro"
            checked={hasOtherDocument}
            onChange={(val) => setHasOtherDocument(val)}
          />
        </div>

        {hasOtherDocument && (
          <div className="space-y-1.5 mt-2">
            <FormField label="Especifique" containerClassName="text-sm">
              <Input
                {...register("other")}
                placeholder="Descreva o documento"
                className="h-9"
              />
            </FormField>
          </div>
        )}
      </div>

      {/* Confirmação */}
      {/* <div className="bg-primary/5 border border-primary/20 rounded-lg p-2.5">
        <div className="flex items-start space-x-2">
          <FormCheckbox
            id="informacoesCorretas"
            label={
              'Declaro que todas as informações fornecidas são verdadeiras e estou ciente de que informações falsas podem resultar no cancelamento da matrícula.'
            }
            checked={!!watch('informacoesCorretas')}
            onChange={(val) => setValue('informacoesCorretas', val)}
            containerClassName="mt-0.5"
          />
        </div>
      </div> */}
    </div>
  );
}
