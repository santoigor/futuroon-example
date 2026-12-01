"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, LinkIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { encrypt } from "@/data-access/iron-session";
import {
  getEducationalLevels,
  getEthnicRacialOptions,
  getGenderIdentities,
  getSexualOrientations,
} from "@/data-access/lookup";
import { enrollInterestedStudent } from "@/data-access/student";
import {
  type registerStudentFormData,
  registerStudentSchema,
} from "@/lib/validations/schemas";

type EnrollStudentModalProps = {
  children: React.ReactNode;
  interestedStudent: StudentResponseDto;
};

export const EnrollInterestedStudentModal = ({
  children,
  interestedStudent,
}: EnrollStudentModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [registrationLink, setRegistrationLink] = useState<string>("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [ethnicOptions, setEthnicOptions] = useState<EthnicRacialResponseDto[]>(
    [],
  );

  const [genderOptions, setGenderOptions] = useState<
    GenderIdentityResponseDto[]
  >([]);

  const [sexualOptions, setSexualOptions] = useState<
    SexualOrientationResponseDto[]
  >([]);

  const [educationalLevels, setEducationalLevels] = useState<
    EducationalLevelResponseDto[]
  >([]);

  const sexualOrientationOptions = sexualOptions.map((orientation) => ({
    id: orientation.id,
    label: orientation.name,
  }));

  const genderIdentityOptions = genderOptions.map((identity) => ({
    id: identity.id,
    label: identity.name,
  }));

  const educationalLevelOptions = educationalLevels.map((level) => ({
    id: level.id,
    label: level.level,
  }));

  const racialEthnicOptions = ethnicOptions.map((opt) => ({
    id: opt.id,
    label: opt.name,
  }));

  const handleGenerateLink = async () => {
    const token = await encrypt(interestedStudent.id);
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    const link = `${baseUrl}/cadastro/aluno?token=${token}`;
    setRegistrationLink(link);
  };

  const handleCopyLink = async () => {
    if (registrationLink) {
      try {
        await navigator.clipboard.writeText(registrationLink);
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 3000);
      } catch (error) {
        console.error("Erro ao copiar link:", error);
      }
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);

    if (!open) {
      setRegistrationLink("");
      setLinkCopied(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<registerStudentFormData>({
    resolver: zodResolver(registerStudentSchema),
    defaultValues: {
      name: "",
      socialName: "",
      email: "",
      phone: "",
      courseName: "",
      cpf: "",
      birthDate: "",
      educationLevel: 0,
      zipCode: "",
      street: "",
      number: "",
      neighborhood: "",
      city: "",
      state: "",
      identityCard: false,
      proofOfResidence: false,
      proofOfSchooling: false,
      responsableName: "",
      responsablePhone: "",
      responsableRelationship: "",
      disability: "",
      complement: "",
      other: "",
      ethnicityId: 0,
      genderIdentityId: 0,
      sexualOrientationId: 0,
      allergies: "",
    },
  });

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    (async () => {
      try {
        const [
          ethnicRacialData,
          genderIdentitiesData,
          sexualOrientationsData,
          educationalLevelsData,
        ] = await Promise.all([
          getEthnicRacialOptions(),
          getGenderIdentities(),
          getSexualOrientations(),
          getEducationalLevels(),
        ]);

        if (!mountedRef.current) return;

        setEthnicOptions(ethnicRacialData.success ? ethnicRacialData.data : []);
        setEducationalLevels(
          educationalLevelsData.success ? educationalLevelsData.data : [],
        );
        setGenderOptions(
          genderIdentitiesData.success ? genderIdentitiesData.data : [],
        );
        setSexualOptions(
          sexualOrientationsData.success ? sexualOrientationsData.data : [],
        );
      } catch (error) {
        console.error("Erro ao carregar lookups", error);
      }
    })();

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const otherValue = watch("other");

  const onSubmit = async (data: registerStudentFormData) => {
    try {
      const formattedData = {
        name: data.name,
        socialName: data.socialName,
        email: data.email,
        phone: data.phone,
        courseName: data.courseName,
        allergies: data.allergies,
        educationalLevelId: Number(data.educationLevel),
        personalInformation: {
          cpf: data.cpf,
          birthDate: data.birthDate,
          disability: data.disability,
          ethnicityId: data.ethnicityId,
          genderIdentityId: data.genderIdentityId,
          sexualOrientationId: data.sexualOrientationId,
          address: {
            zipCode: data.zipCode,
            street: data.street,
            number: data.number,
            complement: data.complement,
            neighborhood: data.neighborhood,
            city: data.city,
            state: data.state,
          },
        },
        submittedDocuments: {
          identityCard: data.identityCard,
          proofOfResidence: data.proofOfResidence,
          proofOfSchooling: data.proofOfSchooling,
          other: data.other,
        },
        contacts: [
          ...(data.contactName
            ? [
                {
                  name: data.contactName,
                  relationship: data.contactRelationship,
                  phone: data.contactPhone,
                  type: "Emergência",
                },
              ]
            : []),
          ...(data.responsableName
            ? [
                {
                  name: data.responsableName,
                  relationship: data.responsableRelationship ?? "",
                  phone: data.responsablePhone ?? "",
                  type: "Responsável",
                },
              ]
            : []),
        ],
      } as StudentPayload;

      const enrolledStudent = await enrollInterestedStudent(
        interestedStudent.id,
        formattedData,
      );

      if (!enrolledStudent.success) {
        toast.error(enrolledStudent.message);
        return;
      }

      toast.success("Aluno cadastrado com sucesso!");
      reset();
      setIsOpen(false);
    } catch (error) {
      console.error("Erro ao cadastrar aluno interessado:", error);
      toast.error("Não foi possível concluir o cadastro do aluno.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalhes do Aluno Interessado</DialogTitle>
          <DialogDescription>
            Preencha todos os campos obrigatórios para cadastrar o aluno
          </DialogDescription>
        </DialogHeader>

        {/* Link de Cadastro */}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-sm">Link de Cadastro</h4>
              <p className="text-xs text-muted-foreground">
                Gere um link para o aluno finalizar o cadastro
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGenerateLink}
            >
              <LinkIcon className="h-4 w-4 mr-2" />
              Gerar Link
            </Button>
          </div>

          {registrationLink && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Input
                  value={registrationLink}
                  readOnly
                  disabled
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={handleCopyLink}
                  className="min-w-25"
                >
                  {linkCopied ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <LinkIcon className="h-4 w-4 mr-2" />
                      Copiar
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Envie este link para o aluno preencher os dados de cadastro
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Dados Pessoais */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Dados Pessoais</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Nome Completo *"
                placeholder="Digite seu nome completo"
                error={errors.name?.message}
                {...register("name")}
              />

              <FormField
                label="Nome Social (opcional)"
                placeholder="Digite seu nome social"
                error={errors.socialName?.message}
                {...register("socialName")}
              />

              <FormField
                label="Nome Completo *"
                placeholder="Digite seu nome completo"
                error={errors.name?.message}
                {...register("name")}
              />

              <FormField
                label="CPF *"
                placeholder="00000000000"
                error={errors.cpf?.message}
                {...register("cpf")}
              />

              <FormField
                type="email"
                label="Email *"
                placeholder="seu@email.com"
                error={errors.email?.message}
                {...register("email")}
              />

              <FormField
                label="Telefone *"
                placeholder="(00) 00000-0000"
                error={errors.phone?.message}
                {...register("phone")}
              />

              <FormField
                type="date"
                label="Data de Nascimento *"
                error={errors.birthDate?.message}
                {...register("birthDate")}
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
                label="Gênero *"
                placeholder="Selecione"
                error={errors.genderIdentityId?.message}
                onValueChange={(value) =>
                  setValue("genderIdentityId", Number(value))
                }
                options={genderIdentityOptions}
              />

              <FormSelect
                label="Escolaridade *"
                placeholder="Selecione"
                error={errors.educationLevel?.message}
                onValueChange={(value) =>
                  setValue("educationLevel", Number(value))
                }
                options={educationalLevelOptions}
              />
            </div>
          </div>

          {/* Endereço */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Cep *"
                placeholder="00000-000"
                error={errors.zipCode?.message}
                {...register("zipCode")}
              />

              <FormField
                label="Rua *"
                placeholder="Digite o nome da rua"
                error={errors.street?.message}
                {...register("street")}
              />

              <FormField
                label="Número *"
                placeholder="Digite o número da residência"
                error={errors.number?.message}
                {...register("number")}
              />

              <FormField
                label="Complemento *"
                placeholder="Digite o complemento do endereço"
                error={errors.complement?.message}
                {...register("complement")}
              />

              <FormField
                label="Bairro *"
                placeholder="Digite o bairro"
                error={errors.neighborhood?.message}
                {...register("neighborhood")}
              />

              <FormField
                label="Cidade *"
                placeholder="Digite a cidade"
                error={errors.city?.message}
                {...register("city")}
              />

              <FormField
                label="Estado *"
                placeholder="Digite o estado"
                error={errors.state?.message}
                {...register("state")}
              />
            </div>
          </div>

          {/* Contato de Emergência */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Contato de Emergência</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Nome do contato *"
                placeholder="Digite o nome do contato"
                error={errors.contactName?.message}
                {...register("contactName")}
              />

              <FormField
                label="Telefone do contato *"
                placeholder="(00) 00000-0000"
                error={errors.contactPhone?.message}
                {...register("contactPhone")}
              />

              <FormField
                label="Parentestco *"
                placeholder="Ex: Irmão, Tio, Amigo"
                error={errors.contactRelationship?.message}
                {...register("contactRelationship")}
              />
            </div>
          </div>

          {/* Responsável */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Responsável</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                label="Nome do responsável *"
                placeholder="Digite o nome do responsável"
                error={errors.responsableName?.message}
                {...register("responsableName")}
              />

              <FormField
                label="Telefone do responsável *"
                placeholder="(00) 00000-0000"
                error={errors.responsablePhone?.message}
                {...register("responsablePhone")}
              />

              <FormField
                label="Parentesco do responsável *"
                placeholder="Ex: Irmão, Tio, Amigo"
                error={errors.responsableRelationship?.message}
                {...register("responsableRelationship")}
              />
            </div>
          </div>

          {/* Cor/Raça */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">
              Identificação Étnico-Racial
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormSelect
                label="Cor ou Raça *"
                placeholder="Selecione"
                error={errors.ethnicityId?.message}
                onValueChange={(value) =>
                  setValue("ethnicityId", Number(value))
                }
                options={racialEthnicOptions}
              />

              {/* {isIndigenous && (
                <div className="space-y-2">
                  <Label htmlFor="etnia">Etnia</Label>
                  <Input
                    id="etnia"
                    {...register('etnia')}
                    placeholder="Especifique a etnia"
                  />
                </div>
              )} */}
            </div>
          </div>

          {/* Informações de Saúde */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Informações de Saúde</h3>
            <div className="grid grid-cols-1 gap-4">
              <FormField
                label="Alergias *"
                placeholder="Digite as alergias do aluno"
                error={errors.allergies?.message}
                {...register("allergies")}
              />

              <FormField
                label="Deficiências *"
                placeholder="Digite as deficiências do aluno"
                error={errors.disability?.message}
                {...register("disability")}
              />
            </div>
          </div>

          {/* Documentos Entregues */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Documentos Entregues</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="identidade"
                  onCheckedChange={(checked) =>
                    setValue("identityCard", !!checked)
                  }
                />
                <Label
                  htmlFor="identidade"
                  className="font-normal cursor-pointer"
                >
                  Identidade (RG ou CNH)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="comprovanteEscolaridade"
                  onCheckedChange={(checked) =>
                    setValue("proofOfSchooling", !!checked)
                  }
                />
                <Label
                  htmlFor="comprovanteEscolaridade"
                  className="font-normal cursor-pointer"
                >
                  Comprovante de Escolaridade
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="comprovanteResidencia"
                  onCheckedChange={(checked) =>
                    setValue("proofOfResidence", !!checked)
                  }
                />
                <Label
                  htmlFor="comprovanteResidencia"
                  className="font-normal cursor-pointer"
                >
                  Comprovante de Residência
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="outro"
                  checked={!!otherValue}
                  onCheckedChange={(checked) => {
                    if (!checked) {
                      setValue("other", "");
                    }
                  }}
                />
                <Label htmlFor="outro" className="font-normal cursor-pointer">
                  Outro
                </Label>
              </div>

              {otherValue && (
                <div className="space-y-2 ml-6 mt-2">
                  <Input
                    id="outro-descricao"
                    {...register("other")}
                    placeholder="Descreva o outro documento"
                    className={errors.other ? "border-destructive" : ""}
                  />
                  {errors.other && (
                    <p className="text-sm text-destructive">
                      {errors.other.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Confirmação */}
          {/* <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-start space-x-2">
              <Checkbox
                id="informacoesCorretas"
                onCheckedChange={(checked) =>
                  setValue('informacoesCorretas', !!checked)
                }
                className={
                  errors.informacoesCorretas ? 'border-destructive' : ''
                }
              />
              <Label
                htmlFor="informacoesCorretas"
                className="font-normal cursor-pointer"
              >
                Certifico que as informações acima estão corretas e atualizadas{' '}
                <span className="text-destructive">*</span>
              </Label>
            </div>
            {errors.informacoesCorretas && (
              <p className="text-sm text-destructive ml-6">
                {errors.informacoesCorretas.message}
              </p>
            )}
          </div> */}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {}}
              //   disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              // disabled={isSubmitting}
            >
              {/* {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar Cadastro'
            )} */}
              Salvar Cadastro
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
