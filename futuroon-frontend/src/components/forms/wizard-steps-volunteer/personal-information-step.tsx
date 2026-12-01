import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { handlePhoneMask, maskCPF } from "@/lib/helpers/masks";
import type { RegisterVolunteerFormInput } from "@/lib/validations/volunteer";

interface PersonalInformationStepProps {
  register: UseFormRegister<RegisterVolunteerFormInput>;
  errors: FieldErrors<RegisterVolunteerFormInput>;
  watch: UseFormWatch<RegisterVolunteerFormInput>;
  setValue: UseFormSetValue<RegisterVolunteerFormInput>;
  clearRootError: () => void;
  genderIdentities: GenderIdentityResponseDto[];
  ethnicRacialOptions: EthnicRacialResponseDto[];
}

export function PersonalInformationStep({
  register,
  errors,
  watch,
  setValue,
  clearRootError,
  genderIdentities,
  ethnicRacialOptions,
}: PersonalInformationStepProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField
        label="Nome"
        placeholder="Seu nome completo"
        error={errors.name?.message}
        {...register("name", { onChange: clearRootError })}
      />

      <FormField
        label="Email"
        type="email"
        placeholder="seu@email.com"
        error={errors.email?.message}
        {...register("email", { onChange: clearRootError })}
      />

      <FormField
        label="Telefone"
        placeholder="(21) 99999-9999"
        error={errors.phone?.message}
        {...register("phone", {
          onChange: (event) => {
            event.target.value = handlePhoneMask(event.target.value);
            clearRootError();
          },
        })}
      />

      <FormField
        label="Data de Nascimento"
        type="date"
        error={errors.birthDate?.message}
        {...register("birthDate", { onChange: clearRootError })}
      />

      <FormField
        label="CPF"
        placeholder="000.000.000-00"
        error={errors.cpf?.message}
        {...register("cpf", {
          onChange: (event) => {
            event.target.value = maskCPF(event.target.value);
            clearRootError();
          },
        })}
      />

      <FormSelect
        label="Identidade de Genero"
        placeholder="Selecione"
        error={errors.genderIdentityId?.message}
        value={
          watch("genderIdentityId") ? String(watch("genderIdentityId")) : ""
        }
        onValueChange={(value) => {
          setValue("genderIdentityId", Number(value), {
            shouldValidate: true,
          });
          clearRootError();
        }}
        options={genderIdentities.map((item) => ({
          id: item.id,
          label: item.name,
        }))}
      />

      <FormSelect
        label="Etnia"
        placeholder="Selecione"
        error={errors.ethnicityId?.message}
        value={watch("ethnicityId") ? String(watch("ethnicityId")) : ""}
        onValueChange={(value) => {
          setValue("ethnicityId", Number(value), {
            shouldValidate: true,
          });
          clearRootError();
        }}
        options={ethnicRacialOptions.map((item) => ({
          id: item.id,
          label: item.name,
        }))}
      />
    </div>
  );
}
