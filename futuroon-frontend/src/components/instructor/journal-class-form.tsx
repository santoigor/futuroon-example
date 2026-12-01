"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { createJournalClass } from "@/data-access/instructors";
import { handleServerErrors } from "@/lib/helpers/handle-server-errors";
import {
  type LessonJournalFormData,
  lessonJournalSchema,
} from "@/lib/validations/schemas";
import { lessonTypeOptions } from "../coordenador/syllabus-registration-form";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { FormField } from "../ui/form-field";
import { FormSelect } from "../ui/form-select";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Table, TableBody, TableCell, TableRow } from "../ui/table";
import { Textarea } from "../ui/textarea";

interface JournalClassFormProps {
  classId: string;
  lessons: InstructorClassLesson[];
  students: InstructorClassStudent[];
  initialData?: Partial<LessonJournalFormData>;
}
export function JournalClassForm({
  classId,
  lessons,
  students,
  initialData,
}: JournalClassFormProps) {
  const router = useRouter();
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchStatus, setBatchStatus] =
    useState<LessonJournalFormData["attendances"][number]["status"]>(
      "PRESENTE",
    );
  const [batchJustification, setBatchJustification] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LessonJournalFormData>({
    resolver: zodResolver(lessonJournalSchema),
    defaultValues: {
      lessonId: initialData?.lessonId || "",
      date: new Date().toISOString().split("T")[0],
      type: initialData?.type,
      content: initialData?.content || "",
      summary: initialData?.summary || "",
      observations: initialData?.observations || "",
      attendances: students.map((s) => ({
        enrollmentId: s.enrollmentId,
        studentName: s.studentName,
        status: "PRESENTE",
        justification: "",
      })),
    },
  });

  const attendances = watch("attendances");
  const selectedLessonId = watch("lessonId");
  const selectedType = watch("type");

  const attendanceStats = {
    presentes: attendances.filter((att) => att.status === "PRESENTE").length,
    ausentes: attendances.filter((att) => att.status === "AUSENTE").length,
    justificados: attendances.filter((att) => att.status === "JUSTIFICADO")
      .length,
    abonados: attendances.filter((att) => att.status === "ABONADO").length,
  };

  const attendanceStatusOptions: {
    value: LessonJournalFormData["attendances"][number]["status"];
    label: string;
  }[] = [
    { value: "PRESENTE", label: "Presente" },
    { value: "AUSENTE", label: "Ausente" },
    { value: "JUSTIFICADO", label: "Justificado" },
    { value: "ABONADO", label: "Abonado" },
  ];

  const lessonOptions: Options[] = lessons.map((lesson) => ({
    id: lesson.id,
    label: `${lesson.order}. ${lesson.title}`,
  }));

  const batchStatusOptions: Options[] = attendanceStatusOptions.map(
    (statusOption) => ({
      id: statusOption.value,
      label: statusOption.label,
    }),
  );

  const updateAttendance = (
    index: number,
    field: "status" | "justification",
    value: string,
  ) => {
    setValue(
      `attendances.${index}.${field}`,
      value as LessonJournalFormData["attendances"][number][typeof field],
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  };

  const handleApplyBatch = () => {
    const shouldSetJustification =
      batchStatus === "JUSTIFICADO" || batchStatus === "ABONADO";

    const updatedAttendances = attendances.map((attendance) => ({
      ...attendance,
      status: batchStatus,
      justification: shouldSetJustification ? batchJustification : "",
    }));

    setValue("attendances", updatedAttendances, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setIsBatchModalOpen(false);
    toast.success("Ações em lote aplicadas com sucesso!");
  };

  const onSubmit = async (data: LessonJournalFormData) => {
    const payload = lessonJournalSchema.parse({
      ...data,
      attendances: data.attendances.map((attendance) => ({
        enrollmentId: attendance.enrollmentId,
        status: attendance.status,
        justification: attendance.justification,
      })),
    });

    const normalizedPayload = JSON.parse(
      JSON.stringify(payload),
    ) as LessonJournalFormData;

    const result = await createJournalClass(classId, normalizedPayload);

    if (!result.success) {
      if (result.errors) handleServerErrors(result.errors, setError);
      toast.error(result.message);
      return;
    }

    toast.success("Diário salvo com sucesso!");
    router.push(`/painel/instrutor/turmas/${classId}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informações do Diário</CardTitle>
          <CardDescription>
            Preencha os detalhes da aula ministrada
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <FormSelect
              label="Aula da Ementa *"
              placeholder="Selecione a aula"
              error={errors.lessonId?.message}
              value={selectedLessonId}
              onValueChange={(value) =>
                setValue("lessonId", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              options={lessonOptions}
            />

            <FormField
              label="Data da Aula *"
              id="data"
              type="date"
              {...register("date")}
              error={errors.date?.message}
            />

            <FormSelect
              label="Tipo de Aula *"
              placeholder="Selecione"
              error={errors.type?.message}
              value={selectedType}
              onValueChange={(value) =>
                setValue("type", value as LessonsType, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              options={lessonTypeOptions}
            />
          </div>

          <FormField
            label="Conteúdo *"
            {...register("content")}
            error={errors.content?.message}
          >
            <Textarea
              rows={3}
              {...register("content")}
              placeholder="Descreva o que foi abordado na aula..."
            />
          </FormField>

          <FormField
            label="Resumo da Aula *"
            {...register("content")}
            error={errors.summary?.message}
          >
            <Textarea
              rows={3}
              {...register("summary")}
              placeholder="Faça um resumo geral da aula..."
            />
          </FormField>

          <FormField
            label="Observações (Opcional)"
            {...register("observations")}
            error={errors.observations?.message}
          >
            <Textarea
              rows={3}
              {...register("observations")}
              placeholder="Observações adicionais sobre a aula..."
            />
          </FormField>
        </CardContent>
      </Card>
      {/* Registro de Presença */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Registro de Presença</CardTitle>
              <CardDescription>
                Marque a presença de todos os alunos
              </CardDescription>
            </div>
            <div className="flex gap-2 text-sm mt-auto">
              <p className="text-green-600 font-medium">
                Presentes: {attendanceStats.presentes}
              </p>
              <p className="text-red-600">
                Ausentes: {attendanceStats.ausentes}
              </p>
              <p className="text-yellow-600">
                Justificados: {attendanceStats.justificados}
              </p>
              <p className="text-blue-600">
                Abonados: {attendanceStats.abonados}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={isBatchModalOpen} onOpenChange={setIsBatchModalOpen}>
              <DialogTrigger asChild>
                <Button type="button" variant="outlinePrimary">
                  Ações em Lote
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>Aplicar Presença em Lote</DialogTitle>
                  <DialogDescription>
                    Defina um status e aplique para todos os alunos desta turma.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <FormSelect
                    label="Status Mestre"
                    value={batchStatus}
                    onValueChange={(value) =>
                      setBatchStatus(
                        value as LessonJournalFormData["attendances"][number]["status"],
                      )
                    }
                    options={batchStatusOptions}
                  />

                  <FormField label="Justificativa/Observação" error={undefined}>
                    <Textarea
                      id="batch-justificativa"
                      rows={3}
                      placeholder={
                        batchStatus === "JUSTIFICADO" ||
                        batchStatus === "ABONADO"
                          ? "Ex: Evento institucional, condição climática, etc."
                          : "Disponível apenas para Justificado ou Abonado"
                      }
                      value={batchJustification}
                      onChange={(event) =>
                        setBatchJustification(event.target.value)
                      }
                      disabled={
                        batchStatus !== "JUSTIFICADO" &&
                        batchStatus !== "ABONADO"
                      }
                    />
                  </FormField>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsBatchModalOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    variant="accent"
                    onClick={handleApplyBatch}
                  >
                    Aplicar a Todos
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableBody>
                {attendances.map((att, index) => (
                  <TableRow key={att.enrollmentId}>
                    <TableCell>{att.studentName}</TableCell>
                    <TableCell>
                      <RadioGroup
                        value={att.status}
                        onValueChange={(value) =>
                          updateAttendance(index, "status", value)
                        }
                        className="grid grid-cols-2 gap-2 md:grid-cols-4"
                      >
                        {attendanceStatusOptions.map((statusOption) => {
                          const statusId = `attendance-${index}-${statusOption.value}`;

                          return (
                            <div
                              key={statusOption.value}
                              className="flex items-center gap-2"
                            >
                              <RadioGroupItem
                                id={statusId}
                                value={statusOption.value}
                              />
                              <Label htmlFor={statusId} className="text-xs">
                                {statusOption.label}
                              </Label>
                            </div>
                          );
                        })}
                      </RadioGroup>
                    </TableCell>
                    <TableCell>
                      {(att.status === "JUSTIFICADO" ||
                        att.status === "ABONADO") && (
                        <Textarea
                          rows={2}
                          value={att.justification || ""}
                          onChange={(event) =>
                            updateAttendance(
                              index,
                              "justification",
                              event.target.value,
                            )
                          }
                          placeholder="Informe a justificativa"
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {errors.attendances?.message && (
            <p className="text-sm text-destructive">
              {errors.attendances.message}
            </p>
          )}
        </CardContent>
      </Card>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Enviando..." : "Salvar Diário"}
      </Button>
    </form>
  );
}
