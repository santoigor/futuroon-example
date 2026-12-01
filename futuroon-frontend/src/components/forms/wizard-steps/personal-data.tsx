"use client";

import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { getCourseNameById } from "@/lib/helpers/get-course-name-by-id";
import { handlePhoneMask, maskCPF } from "@/lib/helpers/masks";
import type { registerStudentFormData } from "@/lib/validations/schemas";

interface PersonalDataProps {
  register: UseFormRegister<registerStudentFormData>;
  errors: FieldErrors<registerStudentFormData>;
  setValue: UseFormSetValue<registerStudentFormData>;
  courses: Course[];
  isExternal: boolean;
  educationalLevels: EducationalLevelResponseDto[];
  sexualOrientations: SexualOrientationResponseDto[];
  genderIdentities: GenderIdentityResponseDto[];
  racialEthnicities: EthnicRacialResponseDto[];
}

export function PersonalData({
  register,
  errors,
  setValue,
  courses,
  isExternal = false,
  genderIdentities,
  sexualOrientations,
  educationalLevels,
  racialEthnicities,
}: PersonalDataProps) {
  const sexualOrientationOptions = sexualOrientations.map((orientation) => ({
    id: orientation.id,
    label: orientation.name,
  }));

  const genderIdentityOptions = genderIdentities.map((identity) => ({
    id: identity.id,
    label: identity.name,
  }));

  const educationalLevelOptions = educationalLevels.map((level) => ({
    id: level.id,
    label: level.level,
  }));

  const coursesOptions = courses.map((course) => ({
    id: course.id,
    label: course.name,
  }));

  const racialEthnicityOptions = racialEthnicities.map((ethnicity) => ({
    id: ethnicity.id,
    label: ethnicity.name,
  }));

  return (
    <div className="space-y-2">
      <div className="text-center mb-1">
        <h3 className="font-semibold text-base">Quem é você?</h3>
        <p className="text-xs text-muted-foreground">
          Vamos começar com seus dados pessoais
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <FormField
          label="Nome Completo *"
          placeholder="Digite seu nome completo"
          error={errors.name?.message}
          {...register("name")}
          readOnly={isExternal}
        />

        <FormField
          label="Nome Social (opcional)"
          placeholder="Digite seu nome social"
          error={errors.socialName?.message}
          {...register("socialName")}
        />

        <FormField
          label="CPF *"
          placeholder="00000000000"
          error={errors.cpf?.message}
          {...register("cpf", {
            onChange: (e) => {
              e.target.value = maskCPF(e.target.value);
            },
          })}
          readOnly={isExternal}
        />

        <FormField
          type="email"
          label="Email *"
          placeholder="seu@email.com"
          error={errors.email?.message}
          {...register("email")}
          readOnly={isExternal}
        />

        <FormField
          label="Telefone *"
          placeholder="(00) 00000-0000"
          error={errors.phone?.message}
          {...register("phone", {
            onChange: (e) => {
              e.target.value = handlePhoneMask(e.target.value);
            },
          })}
          readOnly={isExternal}
        />

        <FormField
          type="date"
          label="Data de Nascimento *"
          error={errors.birthDate?.message}
          {...register("birthDate")}
          readOnly={isExternal}
        />

        <FormSelect
          label="Gênero *"
          placeholder="Selecione"
          error={errors.genderIdentityId?.message}
          onValueChange={(value) => setValue("genderIdentityId", Number(value))}
          options={genderIdentityOptions}
        />

        <FormSelect
          label="Orientação sexual *"
          placeholder="Selecione"
          error={errors.sexualOrientationId?.message}
          onValueChange={(value) =>
            setValue("sexualOrientationId", Number(value))
          }
          options={sexualOrientationOptions}
        />

        <FormSelect
          label="Identificação Étnico-Racial *"
          placeholder="Selecione"
          error={errors.ethnicityId?.message}
          onValueChange={(value) => setValue("ethnicityId", Number(value))}
          options={racialEthnicityOptions}
        />

        <FormSelect
          label="Escolaridade *"
          placeholder="Selecione"
          error={errors.educationLevel?.message}
          onValueChange={(value) => setValue("educationLevel", Number(value))}
          options={educationalLevelOptions}
        />

        <FormSelect
          label="Curso de interesse *"
          placeholder="Selecione"
          error={errors.courseName?.message}
          onValueChange={(value) => {
            const courseName = getCourseNameById(Number(value), courses);

            setValue("courseName", courseName);
          }}
          options={coursesOptions}
        />
      </div>
    </div>
  );
}
