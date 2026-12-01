import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { FormCheckbox } from "@/components/ui/form-checkbox";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import type { RegisterVolunteerFormInput } from "@/lib/validations/volunteer";

interface VolunteerProfileStepProps {
  register: UseFormRegister<RegisterVolunteerFormInput>;
  errors: FieldErrors<RegisterVolunteerFormInput>;
  watch: UseFormWatch<RegisterVolunteerFormInput>;
  setValue: UseFormSetValue<RegisterVolunteerFormInput>;
  clearRootError: () => void;
}

export function VolunteerProfileStep({
  register,
  errors,
  watch,
  setValue,
  clearRootError,
}: VolunteerProfileStepProps) {
  return (
    <div className="space-y-4">
      <FormField
        label="Area de Interesse"
        placeholder="Apoio pedagogico"
        error={errors.areaOfInterest?.message}
        {...register("areaOfInterest", { onChange: clearRootError })}
      />

      <FormField
        label="Motivacao"
        error={errors.motivation?.message}
        containerClassName="space-y-2"
      >
        <Textarea
          placeholder="Quero contribuir com a comunidade..."
          className="min-h-24"
          {...register("motivation", { onChange: clearRootError })}
        />
      </FormField>

      <FormField
        label="Habilidades"
        error={errors.skills?.message}
        containerClassName="space-y-2"
      >
        <Textarea
          placeholder="Comunicacao, organizacao de eventos..."
          className="min-h-24"
          {...register("skills", { onChange: clearRootError })}
        />
      </FormField>

      <FormField
        label="Disponibilidade"
        placeholder="Noites de terca e quinta"
        error={errors.availability?.message}
        {...register("availability", { onChange: clearRootError })}
      />

      <FormField
        label="Como ficou sabendo de nos?"
        placeholder="Indicacao"
        error={errors.source?.message}
        {...register("source", { onChange: clearRootError })}
      />

      <FormCheckbox
        label="Ja tive experiencia como voluntario"
        checked={watch("hasExperience")}
        onChange={(checked) => {
          setValue("hasExperience", checked, { shouldValidate: true });
          clearRootError();
        }}
        containerClassName="pt-2"
      />
    </div>
  );
}
