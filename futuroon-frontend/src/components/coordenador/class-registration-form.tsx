"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import FormCheckbox from "@/components/ui/form-checkbox";
import { FormField } from "@/components/ui/form-field";
import { Label } from "@/components/ui/label";
import { createOrEditClass } from "@/data-access/class";
import { DAYS_OF_WEEK } from "@/lib/helpers/day-of-week";
import { statusOptions } from "@/lib/helpers/status";
import { type ClassFormData, classSchema } from "@/lib/validations/schemas";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { FormSelect } from "../ui/form-select";

interface ClassRegistrationProps {
  classToEdit?: SchoolClass;
  syllabuses: SyllabusLookup[];
  instructors: Options[];
}

export function ClassRegistrationForm({
  classToEdit,
  syllabuses,
  instructors,
}: ClassRegistrationProps) {
  const { push } = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<ClassFormData>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      code: classToEdit?.code || "",
      startDate: classToEdit
        ? new Date(classToEdit.startDate).toISOString().split("T")[0]
        : "",
      endDate: classToEdit
        ? new Date(classToEdit.endDate).toISOString().split("T")[0]
        : "",
      startTime: classToEdit?.startTime || "",
      endTime: classToEdit?.endTime || "",
      daysOfWeek: classToEdit?.daysOfWeek || [],
      room: classToEdit?.room || "",
      capacity: classToEdit?.capacity || 0,
      status: classToEdit?.status || "PLANEJADA",
      instructorId: classToEdit?.instructorId || "",
      syllabusId: classToEdit?.syllabusId || "",
    },
  });

  const onSubmit = async (data: ClassFormData) => {
    const created = await createOrEditClass(data, classToEdit);

    if (!created.success) {
      toast.error(created.message);

      return;
    }

    toast.success("Turma cadastrada com sucesso!");
    push("/painel/coordenador/turmas");
  };

  const daysOfWeekWatch = watch("daysOfWeek") || [];
  const selectedSyllabus = syllabuses.find(
    (item) => item.id === watch("syllabusId"),
  );
  const syllabusOptions = syllabuses.map((item) => ({
    id: item.id,
    label: item.title,
  }));

  const handleDayChange = (dayValue: number, isChecked: boolean) => {
    if (isChecked) {
      setValue("daysOfWeek", [...daysOfWeekWatch, dayValue], {
        shouldValidate: true,
      });

      return;
    }

    setValue(
      "daysOfWeek",
      daysOfWeekWatch.filter((d) => d !== dayValue),
      { shouldValidate: true },
    );
  };

  const unableToEdit =
    classToEdit &&
    (classToEdit.status === "CONCLUIDA" || classToEdit.status === "CANCELADA");

  return (
    <>
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        {unableToEdit && (
          <Alert className="border-amber-600 bg-amber-50 text-amber-900 shadow-sm mb-4">
            <Lock className="h-4 w-4 stroke-amber-600" />
            <AlertTitle className="font-bold">
              Turma {classToEdit?.status.toLowerCase()}
            </AlertTitle>
            <AlertDescription>
              Esta turma já foi {classToEdit?.status.toLowerCase()} e não
              permite mais edições. Para qualquer alteração, entre em contato
              com o administrador.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Informações Básicas</CardTitle>
                <CardDescription>Dados principais da turma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Código */}
                <FormField
                  label="Código da Turma *"
                  placeholder="Ex: WEB-2025-01"
                  error={errors.code?.message}
                  {...register("code")}
                  disabled={unableToEdit}
                />

                {/* Status */}
                <FormSelect
                  label="Status *"
                  placeholder="Selecione"
                  error={errors.status?.message}
                  onValueChange={(value) => setValue("status", value)}
                  options={statusOptions}
                  disabled={unableToEdit}
                  defaultValue={classToEdit?.status}
                />

                {/* Ementa */}
                <FormSelect
                  label="Ementa *"
                  placeholder="Selecione"
                  error={errors.syllabusId?.message}
                  onValueChange={(value) => setValue("syllabusId", value)}
                  options={syllabusOptions}
                  disabled={unableToEdit}
                  defaultValue={classToEdit?.syllabusId}
                />

                {/* Curso */}
                <FormField
                  label="Módulo"
                  value={selectedSyllabus?.course?.name || ""}
                  placeholder="Selecione uma ementa"
                  readOnly
                  disabled={unableToEdit}
                />

                {/* Instrutor */}
                <FormSelect
                  label="Instrutor *"
                  placeholder="Selecione"
                  defaultValue={classToEdit?.instructorId}
                  error={errors.instructorId?.message}
                  onValueChange={(value) => setValue("instructorId", value)}
                  options={instructors}
                  disabled={unableToEdit}
                />
              </CardContent>
            </Card>

            {/* Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Agenda</CardTitle>
                <CardDescription>Datas e horários da turma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Data Início */}
                  <FormField
                    label="Data de Início *"
                    type="date"
                    error={errors.startDate?.message}
                    {...register("startDate")}
                    disabled={unableToEdit}
                  />

                  {/* Data Fim */}
                  <FormField
                    label="Data de Término *"
                    type="date"
                    error={errors.endDate?.message}
                    {...register("endDate")}
                    disabled={unableToEdit}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Horário */}
                  <FormField
                    label="Horário de início *"
                    type="time"
                    error={errors.startTime?.message}
                    {...register("startTime")}
                    disabled={unableToEdit}
                  />
                  <FormField
                    type="time"
                    label="Horário de fim *"
                    error={errors.endTime?.message}
                    {...register("endTime")}
                    disabled={unableToEdit}
                  />
                </div>

                {/* Dias da Semana */}
                <div className="space-y-2">
                  <Label>
                    Dias da Semana <span className="text-destructive">*</span>
                  </Label>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {DAYS_OF_WEEK.map((day) => (
                      <FormCheckbox
                        key={day.value}
                        id={`day-${day.value}`}
                        label={day.label}
                        checked={daysOfWeekWatch.includes(day.value)}
                        onChange={(isChecked) =>
                          handleDayChange(day.value, isChecked)
                        }
                        disabled={unableToEdit}
                      />
                    ))}
                  </div>

                  {errors.daysOfWeek && (
                    <p className="text-sm text-destructive font-medium">
                      {errors.daysOfWeek.message}
                    </p>
                  )}
                </div>

                {/* Sala */}
                <FormField
                  label="Sala"
                  placeholder="Ex: Sala 101"
                  error={errors.room?.message}
                  {...register("room")}
                  disabled={unableToEdit}
                />
              </CardContent>
            </Card>

            {/* Capacity */}
            <Card>
              <CardHeader>
                <CardTitle>Capacidade</CardTitle>
                <CardDescription>Número de vagas para a turma</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  label="Total de Vagas *"
                  error={errors.capacity?.message}
                  type="number"
                  min="0"
                  placeholder="30"
                  {...register("capacity", { valueAsNumber: true })}
                  disabled={unableToEdit}
                />
              </CardContent>
            </Card>

            {/* Agendamento de Aulas */}
            {/* {ementaSelecionada && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Agendamento de Aulas</CardTitle>
                      <CardDescription>
                        {ementaSelecionada.aulas.length} aulas - Defina as datas
                        específicas
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">
                      {Object.keys(aulasDatas).length} /{' '}
                      {ementaSelecionada.aulas.length} agendadas
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {!dataInicioWatch ||
                  !dataFimWatch ||
                  !diasSemanaWatch ||
                  diasSemanaWatch.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">
                        Preencha as datas de início e fim e selecione os dias da
                        semana para agendar as aulas
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {ementaSelecionada.aulas.map((aula, index) => (
                        <div
                          key={aula.id}
                          className="flex items-start gap-3 p-4 border rounded-lg bg-muted/20"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <BookOpen className="h-4 w-4 text-primary" />
                              <p className="font-medium text-sm">
                                Aula {aula.numero}: {aula.titulo}
                              </p>
                              <Badge
                                variant="secondary"
                                className="text-xs capitalize"
                              >
                                {aula.tipo}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Carga horária: {aula.cargaHoraria}h
                            </p>
                          </div>
                          <div className="w-40">
                            <Input
                              type="date"
                              value={aulasDatas[aula.id] || ''}
                              onChange={(e) => {
                                setAulasDatas({
                                  ...aulasDatas,
                                  [aula.id]: e.target.value,
                                });
                              }}
                              min={dataInicioWatch}
                              max={dataFimWatch}
                              className="text-sm"
                            />
                          </div>
                        </div>
                      ))}
                      {calcularDatasAulas.length <
                        ementaSelecionada.aulas.length && (
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm text-yellow-800">
                            <strong>Atenção:</strong> O período selecionado (
                            {dataInicioWatch} a {dataFimWatch}) nos dias da
                            semana escolhidos não é suficiente para agendar
                            todas as {ementaSelecionada.aulas.length} aulas.
                            Apenas {calcularDatasAulas.length} aulas foram
                            agendadas automaticamente.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )} */}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || unableToEdit}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Salvar Turma
                    </>
                  )}
                </Button>
                <Link href="/painel/coordenador/turmas">
                  <Button type="button" variant="outline" className="w-full">
                    Cancelar
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Help */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Dicas</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>• O código da turma deve ser único</p>
                <p>• Selecione uma ementa que define o conteúdo da turma</p>
                <p>• O módulo exibido acima vem vinculado à ementa escolhida</p>
                <p>• Selecione pelo menos um dia da semana</p>
                <p>• As datas das aulas são calculadas automaticamente</p>
                <p>• Você pode ajustar manualmente a data de cada aula</p>
                <p>• A turma será criada com status &quot;Planejada&quot;</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </>
  );
}
