"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { updateStudent } from "@/data-access/student";
import { handleCepMask, handlePhoneMask, maskCPF } from "@/lib/helpers/masks";
import {
  type UpdateStudentFormData,
  updateStudentSchema,
} from "@/lib/validations/schemas";

interface StudentEditFormProps {
  studentId: string;
  defaultValues: UpdateStudentDto;
  educationalLevels: EducationalLevelResponseDto[];
  racialEthnicities: EthnicRacialResponseDto[];
  genderIdentities: GenderIdentityResponseDto[];
  sexualOrientations: SexualOrientationResponseDto[];
  onSuccess?: () => void;
}

const statusOptions: Array<{ value: StudentStatus; label: string }> = [
  { value: "INTERESSADO", label: "Interessado" },
  { value: "MATRICULADO", label: "Matriculado" },
  { value: "FORMADO", label: "Formado" },
  { value: "NAO_MATRICULADO", label: "Não matriculado" },
  { value: "EVADIDO", label: "Evadido" },
];

export function StudentEditForm({
  studentId,
  defaultValues,
  educationalLevels,
  racialEthnicities,
  genderIdentities,
  sexualOrientations,
  onSuccess,
}: StudentEditFormProps) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<UpdateStudentFormData>({
    resolver: zodResolver(updateStudentSchema),
    mode: "onBlur",
    defaultValues,
  });

  const onSubmit = async (data: UpdateStudentFormData) => {
    const result = await updateStudent(studentId, {
      ...data,
      email: data.email ?? "",
    });

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success("Aluno atualizado com sucesso!");
    router.refresh();
    onSuccess?.();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-3 md:grid-cols-2">
        <FormField
          label="Nome"
          error={errors.name?.message}
          {...register("name")}
        />

        <FormField
          label="Nome social"
          error={errors.socialName?.message}
          {...register("socialName")}
        />

        <FormField
          label="Email"
          type="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <FormField
          label="Telefone"
          error={errors.phone?.message}
          {...register("phone", {
            onChange: (event) => {
              event.target.value = handlePhoneMask(event.target.value);
            },
          })}
        />

        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={watch("status")}
            onValueChange={(value) =>
              setValue("status", value as StudentStatus)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione o status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.status?.message && (
            <p className="text-xs text-red-500">{errors.status.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Escolaridade</Label>
          <Select
            value={String(watch("educationalLevelId") || "")}
            onValueChange={(value) =>
              setValue("educationalLevelId", Number(value), {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {educationalLevels.map((level) => (
                <SelectItem key={level.id} value={String(level.id)}>
                  {level.level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.educationalLevelId?.message && (
            <p className="text-xs text-red-500">
              {errors.educationalLevelId.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-md border p-4">
        <h3 className="text-sm font-semibold">Informações pessoais</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <FormField
            label="CPF"
            error={errors.personalInformation?.cpf?.message}
            {...register("personalInformation.cpf", {
              onChange: (event) => {
                event.target.value = maskCPF(event.target.value);
              },
            })}
          />

          <FormField
            label="Data de nascimento"
            type="date"
            error={errors.personalInformation?.birthDate?.message}
            {...register("personalInformation.birthDate")}
          />

          <FormField
            label="Deficiência"
            error={errors.personalInformation?.disability?.message}
            {...register("personalInformation.disability")}
          />

          <div className="space-y-2">
            <Label>Etnia</Label>
            <Select
              value={String(watch("personalInformation.ethnicityId") || "")}
              onValueChange={(value) =>
                setValue("personalInformation.ethnicityId", Number(value), {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {racialEthnicities.map((item) => (
                  <SelectItem key={item.id} value={String(item.id)}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.personalInformation?.ethnicityId?.message && (
              <p className="text-xs text-red-500">
                {errors.personalInformation.ethnicityId.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Identidade de gênero</Label>
            <Select
              value={String(
                watch("personalInformation.genderIdentityId") || "",
              )}
              onValueChange={(value) =>
                setValue(
                  "personalInformation.genderIdentityId",
                  Number(value),
                  {
                    shouldValidate: true,
                  },
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {genderIdentities.map((item) => (
                  <SelectItem key={item.id} value={String(item.id)}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.personalInformation?.genderIdentityId?.message && (
              <p className="text-xs text-red-500">
                {errors.personalInformation.genderIdentityId.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Orientação sexual</Label>
            <Select
              value={String(
                watch("personalInformation.sexualOrientationId") || "",
              )}
              onValueChange={(value) =>
                setValue(
                  "personalInformation.sexualOrientationId",
                  Number(value),
                  {
                    shouldValidate: true,
                  },
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {sexualOrientations.map((item) => (
                  <SelectItem key={item.id} value={String(item.id)}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.personalInformation?.sexualOrientationId?.message && (
              <p className="text-xs text-red-500">
                {errors.personalInformation.sexualOrientationId.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-md border p-4">
        <h3 className="text-sm font-semibold">Endereço</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <FormField
            label="CEP"
            error={errors.personalInformation?.address?.zipCode?.message}
            {...register("personalInformation.address.zipCode", {
              onChange: (event) => {
                event.target.value = handleCepMask(event.target.value);
              },
            })}
          />

          <FormField
            label="Rua"
            error={errors.personalInformation?.address?.street?.message}
            {...register("personalInformation.address.street")}
          />

          <FormField
            label="Número"
            error={errors.personalInformation?.address?.number?.message}
            {...register("personalInformation.address.number")}
          />

          <FormField
            label="Complemento"
            error={errors.personalInformation?.address?.complement?.message}
            {...register("personalInformation.address.complement")}
          />

          <FormField
            label="Bairro"
            error={errors.personalInformation?.address?.neighborhood?.message}
            {...register("personalInformation.address.neighborhood")}
          />

          <FormField
            label="Cidade"
            error={errors.personalInformation?.address?.city?.message}
            {...register("personalInformation.address.city")}
          />

          <FormField
            label="Estado"
            error={errors.personalInformation?.address?.state?.message}
            {...register("personalInformation.address.state")}
          />
        </div>
      </div>

      <div className="space-y-3 rounded-md border p-4">
        <h3 className="text-sm font-semibold">Documentos</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={!!watch("submittedDocuments.identityCard")}
              onCheckedChange={(checked) =>
                setValue("submittedDocuments.identityCard", checked === true)
              }
            />
            <Label>Documento de identidade</Label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              checked={!!watch("submittedDocuments.proofOfResidence")}
              onCheckedChange={(checked) =>
                setValue(
                  "submittedDocuments.proofOfResidence",
                  checked === true,
                )
              }
            />
            <Label>Comprovante de residência</Label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              checked={!!watch("submittedDocuments.proofOfSchooling")}
              onCheckedChange={(checked) =>
                setValue(
                  "submittedDocuments.proofOfSchooling",
                  checked === true,
                )
              }
            />
            <Label>Comprovante de escolaridade</Label>
          </div>

          <FormField
            label="Outros documentos"
            error={errors.submittedDocuments?.other?.message}
            {...register("submittedDocuments.other")}
          />
        </div>
      </div>

      <div className="space-y-3 rounded-md border p-4">
        <h3 className="text-sm font-semibold">Contato</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <FormField
            label="Nome do contato"
            error={errors.contacts?.[0]?.name?.message}
            {...register("contacts.0.name")}
          />

          <FormField
            label="Parentesco"
            error={errors.contacts?.[0]?.relationship?.message}
            {...register("contacts.0.relationship")}
          />

          <FormField
            label="Telefone"
            error={errors.contacts?.[0]?.phone?.message}
            {...register("contacts.0.phone", {
              onChange: (event) => {
                event.target.value = handlePhoneMask(event.target.value);
              },
            })}
          />

          <FormField
            label="Tipo"
            error={errors.contacts?.[0]?.type?.message}
            {...register("contacts.0.type")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Alergias</Label>
        <Textarea
          rows={3}
          placeholder="Informe alergias ou use 'Nenhuma'"
          {...register("allergies")}
        />
        {errors.allergies?.message && (
          <p className="text-xs text-red-500">{errors.allergies.message}</p>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar alterações"}
        </Button>
      </div>
    </form>
  );
}
