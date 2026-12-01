"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { enrollStudentInClass } from "@/data-access/class";
import { enrollStudent } from "@/data-access/student";
import { getCourseNameById } from "@/lib/helpers/get-course-name-by-id";
import {
  type LinkClassFormData,
  linkClassSchema,
  type registerStudentFormData,
  registerStudentSchema,
} from "@/lib/validations/schemas";
import { Contact } from "./wizard-steps/contact";
import { Documentation } from "./wizard-steps/documentation";
import { HealthData } from "./wizard-steps/health-data";
import { LinkClass } from "./wizard-steps/link-class";
import { PersonalData } from "./wizard-steps/personal-data";
import { SocialContext } from "./wizard-steps/social-context";

interface StudentRegistrationWizardProps {
  courses: Course[];
  isExternal?: boolean;
  student?: StudentResponseDto | null;
  sexualOrientations: SexualOrientationResponseDto[];
  genderIdentities: GenderIdentityResponseDto[];
  educationalLevels: EducationalLevelResponseDto[];
  racialEthnicities: EthnicRacialResponseDto[];
  classes?: SchoolClass[];
}

const ALL_STEPS = [
  { id: 1, title: "Quem é", description: "Dados pessoais" },
  { id: 2, title: "Contato", description: "Endereço" },
  { id: 3, title: "Contexto Social", description: "Responsável e emergência" },
  { id: 4, title: "Saúde", description: "Informações de saúde" },
  { id: 5, title: "Documentos", description: "Documentação" },
  { id: 6, title: "Vincular Turma", description: "Opcional" },
];

const EXTERNAL_STEPS = [
  { id: 1, title: "Quem é", description: "Dados pessoais" },
  { id: 2, title: "Contato", description: "Endereço" },
  { id: 3, title: "Contexto Social", description: "Responsável e emergência" },
  { id: 4, title: "Saúde", description: "Informações de saúde" },
];

export function StudentRegistrationWizard({
  courses,
  classes = [],
  isExternal = false,
  student,
  sexualOrientations,
  genderIdentities,
  educationalLevels,
  racialEthnicities,
}: StudentRegistrationWizardProps) {
  const router = useRouter();
  const STEPS = isExternal ? EXTERNAL_STEPS : ALL_STEPS;
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const [studentId, setStudentId] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    trigger,
    watch,
    setValue,
  } = useForm<registerStudentFormData>({
    resolver: zodResolver(
      registerStudentSchema,
    ) as unknown as Resolver<registerStudentFormData>,
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      name: student?.name || "",
      cpf: student?.cpf || "",
      email: student?.email || "",
      phone: student?.phone || "",
      birthDate: student?.birthDate || "",
      courseName: getCourseNameById(student?.courseOfInterestId, courses),
      identityCard: false,
      proofOfResidence: false,
      proofOfSchooling: false,
    },
  });

  const progress = (currentStep / STEPS.length) * 100;

  // Altere a lógica do showNextButton para garantir que na etapa 5 o botão mude
  const isInternalAndLastDataStep = !isExternal && currentStep === 5;
  const isExternalAndLastStep = isExternal && currentStep === 4;
  const isSubmitStep = isInternalAndLastDataStep || isExternalAndLastStep;

  const renderStepContent = (step: number) => {
    switch (step) {
      case 1:
        return (
          <PersonalData
            isExternal={isExternal}
            register={register}
            errors={errors}
            setValue={setValue}
            courses={courses}
            sexualOrientations={sexualOrientations}
            genderIdentities={genderIdentities}
            educationalLevels={educationalLevels}
            racialEthnicities={racialEthnicities}
          />
        );
      case 2:
        return (
          <Contact
            register={register}
            errors={errors}
            watch={watch}
            setValue={setValue}
          />
        );
      case 3:
        return <SocialContext register={register} errors={errors} />;
      case 4:
        return <HealthData register={register} errors={errors} />;
      case 5:
        if (isExternal) return;

        return (
          <Documentation
            register={register}
            setValue={setValue}
            watch={watch}
          />
        );
      default:
        return null;
    }
  };

  const validateStep = async (step: number): Promise<boolean> => {
    let fieldsToValidate: (keyof registerStudentFormData)[] = [];

    switch (step) {
      case 1:
        fieldsToValidate = [
          "name",
          "cpf",
          "email",
          "phone",
          "birthDate",
          "genderIdentityId",
          "educationLevel",
          "courseName",
          "sexualOrientationId",
          "ethnicityId",
        ];
        break;
      case 2:
        fieldsToValidate = ["street", "zipCode", "city", "state"];
        break;
      case 3:
        fieldsToValidate = [
          "responsableName",
          "responsablePhone",
          "responsableRelationship",
          "contactName",
          "contactPhone",
          "contactRelationship",
        ];
        break;
      // Para os casos 4, 5 e 6 (opcionais/sem campos específicos no schema principal)
      default:
        if (!completedSteps.includes(step)) {
          setCompletedSteps((prev) => [...prev, step]);
        }
        return true;
    }

    // Validação dos campos obrigatórios (Passos 1, 2 e 3)
    const result = await trigger(fieldsToValidate);

    if (result && !completedSteps.includes(step)) {
      setCompletedSteps((prev) => [...prev, step]);
    }

    return result;
  };

  const handleNext = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const isValid = await validateStep(currentStep);

    if (isValid) {
      if (currentStep < (isExternal ? 4 : 5)) {
        setCurrentStep((prev) => prev + 1);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFormSubmit = async (data: registerStudentFormData) => {
    const result = await enrollStudent(data, isExternal, student?.id);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    if (result.data?.id) {
      setStudentId(result.data.id);
    }

    toast.success("Aluno cadastrado com sucesso!");

    if (!isExternal) {
      setCurrentStep(6);
    }
  };

  const {
    handleSubmit: handleLinkClassSubmit,
    setValue: setLinkValue,
    formState: { isSubmitting: isSubmittingLinkClass },
    watch: watchForm,
  } = useForm<LinkClassFormData>({
    resolver: zodResolver(linkClassSchema),
    defaultValues: {
      classId: "",
    },
  });

  const handleLinkClassFormSubmit = async (data: LinkClassFormData) => {
    const addStudentToClass = await enrollStudentInClass(data.classId, {
      studentId,
    });

    if (!addStudentToClass.success) {
      toast.error(addStudentToClass.message);
      return;
    }

    toast.success("Aluno vinculado com sucesso");
    router.push("/painel/coordenador/aluno");
  };

  const selectedClassId = watchForm("classId");

  return (
    <div className="space-y-2">
      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <p className="text-xs font-medium">
            Etapa {currentStep} de {STEPS.length}
          </p>
          <p className="text-xs text-muted-foreground">
            {Math.round(progress)}% completo
          </p>
        </div>
        <Progress value={progress} className="h-1" />
      </div>

      {/* Steps Indicator */}
      <div className="flex justify-between gap-1 py-1">
        {STEPS.map((step) => (
          <div
            key={step.id}
            className={`flex flex-col items-center flex-1 gap-1 ${
              step.id !== STEPS.length ? "border-r border-border" : ""
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                completedSteps.includes(step.id)
                  ? "bg-green-500 text-white"
                  : currentStep === step.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {completedSteps.includes(step.id) ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <span className="text-xs font-semibold">{step.id}</span>
              )}
            </div>
            <p
              className={`text-xs font-medium text-center leading-none ${
                currentStep === step.id
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {step.title}
            </p>
          </div>
        ))}
      </div>

      {/* Form Content */}
      {currentStep < 6 ? (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-2">
          <div>{renderStepContent(currentStep)}</div>

          <div className="flex justify-between pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1 || isSubmitting}
              size="sm"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>

            {/* Se NÃO for a etapa de finalizar, renderiza botão comum */}
            {!isSubmitStep ? (
              <Button type="button" onClick={handleNext} size="sm">
                Próximo
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              /* Se FOR a etapa de finalizar, renderiza o submit */
              <Button type="submit" disabled={isSubmitting} size="sm">
                {isSubmitting ? "Salvando..." : "Finalizar Cadastro"}
              </Button>
            )}
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleLinkClassSubmit(handleLinkClassFormSubmit)}
          className="space-y-2"
        >
          <div>
            <LinkClass
              classes={classes}
              classId={selectedClassId}
              onClassChange={(id) => {
                if (!id) return;
                setLinkValue("classId", id);
              }}
            />
          </div>

          <div className="flex justify-end pt-2 border-t">
            <Button type="submit" disabled={isSubmittingLinkClass} size="sm">
              {isSubmitting ? "Salvando..." : "Vincular à turma"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
