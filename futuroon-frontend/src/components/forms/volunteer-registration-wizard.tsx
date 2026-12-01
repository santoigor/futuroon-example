"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Path, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { registerVolunteerPublic } from "@/data-access/volunteer";
import {
  type RegisterVolunteerFormInput,
  registerVolunteerSchema,
} from "@/lib/validations/volunteer";
import { AddressStep } from "./wizard-steps-volunteer/address-step";
import { PersonalInformationStep } from "./wizard-steps-volunteer/personal-information-step";
import { VolunteerProfileStep } from "./wizard-steps-volunteer/volunteer-profile-step";

interface VolunteerRegistrationWizardProps {
  isExternal?: boolean;
  genderIdentities: GenderIdentityResponseDto[];
  ethnicRacialOptions: EthnicRacialResponseDto[];
}

const STEPS: Array<{
  id: number;
  title: string;
  fields: Path<RegisterVolunteerFormInput>[];
}> = [
  {
    id: 1,
    title: "Dados Pessoais",
    fields: [
      "name",
      "email",
      "phone",
      "birthDate",
      "genderIdentityId",
      "ethnicityId",
      "cpf",
    ],
  },
  {
    id: 2,
    title: "Endereco",
    fields: [
      "address.zipCode",
      "address.street",
      "address.number",
      "address.neighborhood",
      "address.city",
      "address.state",
    ],
  },
  {
    id: 3,
    title: "Perfil Voluntario",
    fields: [
      "areaOfInterest",
      "motivation",
      "skills",
      "availability",
      "source",
      "hasExperience",
    ],
  },
];

export function VolunteerRegistrationWizard({
  isExternal = false,
  genderIdentities,
  ethnicRacialOptions,
}: VolunteerRegistrationWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const {
    register,
    handleSubmit,
    trigger,
    setError,
    clearErrors,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterVolunteerFormInput>({
    resolver: zodResolver(registerVolunteerSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      birthDate: "",
      genderIdentityId: 0,
      ethnicityId: 0,
      cpf: "",
      address: {
        zipCode: "",
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
      },
      areaOfInterest: "",
      motivation: "",
      skills: "",
      availability: "",
      hasExperience: false,
      source: "",
    },
  });

  const progress = (currentStep / STEPS.length) * 100;

  const clearRootError = () => {
    if (errors.root) {
      clearErrors("root");
    }
  };

  const validateCurrentStep = async () => {
    const fields = STEPS[currentStep - 1]?.fields ?? [];
    const isValid = await trigger(fields);

    if (isValid && !completedSteps.includes(currentStep)) {
      setCompletedSteps((prev) => [...prev, currentStep]);
    }

    return isValid;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();

    if (isValid && currentStep < STEPS.length) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const onSubmit = async (data: RegisterVolunteerFormInput) => {
    const result = await registerVolunteerPublic(data);

    if (!result.success) {
      setError("root", { message: result.message });
      return;
    }

    toast.success("Voluntario cadastrado com sucesso!");

    if (isExternal) {
      router.push("/cadastro/voluntario/sucesso");
      return;
    }

    router.push("/painel/admin/voluntarios");
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalInformationStep
            register={register}
            errors={errors}
            watch={watch}
            setValue={setValue}
            clearRootError={clearRootError}
            genderIdentities={genderIdentities}
            ethnicRacialOptions={ethnicRacialOptions}
          />
        );

      case 2:
        return (
          <AddressStep
            register={register}
            setValue={setValue}
            errors={errors}
            clearRootError={clearRootError}
          />
        );

      case 3:
        return (
          <VolunteerProfileStep
            register={register}
            errors={errors}
            watch={watch}
            setValue={setValue}
            clearRootError={clearRootError}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <p className="text-sm font-medium">
            Etapa {currentStep} de {STEPS.length}
          </p>
          <p className="text-sm text-muted-foreground">
            {Math.round(progress)}% completo
          </p>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <div className="flex gap-2">
        {STEPS.map((step) => (
          <button
            key={step.id}
            type="button"
            onClick={() => step.id < currentStep && setCurrentStep(step.id)}
            disabled={step.id > currentStep}
            className={
              "flex-1 rounded-md border p-2 text-left transition-colors " +
              (step.id === currentStep
                ? "border-primary bg-primary/5"
                : "border-border")
            }
          >
            <div className="flex items-center gap-2">
              <div
                className={
                  "h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold " +
                  (completedSteps.includes(step.id)
                    ? "bg-primary text-primary-foreground"
                    : step.id === currentStep
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground")
                }
              >
                {completedSteps.includes(step.id) ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  step.id
                )}
              </div>
              <span className="text-xs md:text-sm">{step.title}</span>
            </div>
          </button>
        ))}
      </div>

      {errors.root && (
        <p className="text-sm text-destructive text-center">
          {errors.root.message}
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="min-h-105">{renderStep()}</div>

        <div className="flex justify-between border-t pt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={handleBack}
            disabled={currentStep === 1 || isSubmitting}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Button>

          {currentStep < STEPS.length ? (
            <Button
              key="volunteer-next-button"
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="gap-1"
            >
              Proxima
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              key="volunteer-submit-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Enviando..." : "Finalizar Cadastro"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
