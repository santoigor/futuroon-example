"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  StudentPrimaryInfoCards,
  StudentSidebarInfoCards,
} from "@/components/student/student-information-cards";
import type { BadgeProps } from "@/components/ui/badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { createStudentNote } from "@/data-access/student";
import { formatDate } from "@/lib/helpers/format-date";
import {
  type StudentPedagogicalNoteFormData,
  studentPedagogicalNoteSchema,
} from "@/lib/validations/schemas";

const noteTypeLabels: Record<StudentAcademicProfileNoteType, string> = {
  GERAL: "Geral",
  COMPORTAMENTO: "Comportamento",
  DESEMPENHO: "Desempenho",
  ALERTA: "Alerta",
};

const noteTypeVariants: Record<
  StudentAcademicProfileNoteType,
  BadgeProps["variant"]
> = {
  GERAL: "secondary",
  COMPORTAMENTO: "default",
  DESEMPENHO: "accent",
  ALERTA: "destructive",
};

const attendanceStatusLabels: Record<string, string> = {
  PRESENTE: "Presente",
  FALTA: "Falta",
  AUSENTE: "Ausente",
  FALTA_JUSTIFICADA: "Falta justificada",
  JUSTIFICADO: "Justificado",
  ABONADO: "Abonado",
};

const attendanceStatusVariants: Record<string, BadgeProps["variant"]> = {
  PRESENTE: "success",
  FALTA: "destructive",
  AUSENTE: "destructive",
  FALTA_JUSTIFICADA: "secondary",
  JUSTIFICADO: "secondary",
  ABONADO: "default",
};

function formatStatusLabel(status: string): string {
  return (
    attendanceStatusLabels[status] ??
    status
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/(^|\s)\S/g, (char) => char.toUpperCase())
  );
}

function formatNoteType(type: string): string {
  const normalizedType = type.toUpperCase() as StudentAcademicProfileNoteType;
  return (
    noteTypeLabels[normalizedType] ??
    type
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/(^|\s)\S/g, (char) => char.toUpperCase())
  );
}

function getNoteVariant(type: string): BadgeProps["variant"] {
  const normalizedType = type.toUpperCase() as StudentAcademicProfileNoteType;
  return noteTypeVariants[normalizedType] ?? "outline";
}

interface AttendanceRecord extends StudentAcademicProfileAttendance {
  classCode: string;
  classStatus: string;
}

interface StudentAcademicProfileProps {
  student: StudentAcademicProfileResponseDto;
}

export function StudentAcademicProfile({
  student,
}: StudentAcademicProfileProps) {
  const { refresh } = useRouter();
  const [isCreateNoteOpen, setIsCreateNoteOpen] = useState(false);
  const [noteFilter, setNoteFilter] = useState<string>("TODOS");
  const [attendancePage, setAttendancePage] = useState(1);
  const [isSubmitting, startTransition] = useTransition();
  const itemsPerPage = 10;

  const defaultNoteFormValues: StudentPedagogicalNoteFormData = {
    classId: student.classes[0]?.classId ?? "",
    type: "GERAL",
    title: "",
    observation: "",
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<StudentPedagogicalNoteFormData>({
    resolver: zodResolver(studentPedagogicalNoteSchema),
    defaultValues: defaultNoteFormValues,
  });

  const selectedNoteClassId = watch("classId");
  const selectedNoteType = watch("type");

  const attendanceRecords = useMemo<AttendanceRecord[]>(() => {
    return student.classes
      .flatMap((classItem) =>
        classItem.attendances.map((attendance) => ({
          ...attendance,
          classCode: classItem.classCode,
          classStatus: classItem.classStatus,
        })),
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [student.classes]);

  const sortedNotes = useMemo(() => {
    return [...student.notes].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [student.notes]);

  const filteredNotes =
    noteFilter === "TODOS"
      ? sortedNotes
      : sortedNotes.filter((note) => note.type.toUpperCase() === noteFilter);

  const totalAttendances = attendanceRecords.length;
  const presentAttendances = attendanceRecords.filter(
    (record) => record.status === "PRESENTE",
  ).length;
  const justifiedAttendances = attendanceRecords.filter(
    (record) =>
      record.status === "FALTA_JUSTIFICADA" || record.status === "JUSTIFICADO",
  ).length;
  const abonadoAttendances = attendanceRecords.filter(
    (record) => record.status === "ABONADO",
  ).length;
  const absentAttendances = attendanceRecords.filter(
    (record) => record.status === "FALTA" || record.status === "AUSENTE",
  ).length;

  const attendanceRate =
    totalAttendances > 0
      ? Math.round((presentAttendances / totalAttendances) * 100)
      : 0;

  const totalAttendancePages = Math.ceil(
    attendanceRecords.length / itemsPerPage,
  );
  const startIndex = (attendancePage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAttendance = attendanceRecords.slice(startIndex, endIndex);

  const uniqueNoteTypes = useMemo(() => {
    return Array.from(
      new Set(sortedNotes.map((note) => note.type.toUpperCase())),
    );
  }, [sortedNotes]);

  const handleCreateNote = handleSubmit((data) => {
    startTransition(async () => {
      const result = await createStudentNote(student.studentId, {
        type: data.type,
        title: data.title,
        observation: data.observation,
        classId: data.classId,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      reset(defaultNoteFormValues);
      setIsCreateNoteOpen(false);
      toast.success("Anotação registrada com sucesso!");
      refresh();
    });
  });

  const primaryClass = student.classes[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <StudentPrimaryInfoCards student={student} />

          {primaryClass && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Turma
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    Código da Turma
                  </p>
                  <p className="text-lg font-semibold">
                    {primaryClass.classCode}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Status: {formatStatusLabel(primaryClass.classStatus)}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <StudentSidebarInfoCards student={student} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total de Aulas
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendances}</div>
            <p className="text-xs text-muted-foreground">Aulas registradas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Presenças</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {presentAttendances}
            </div>
            <p className="text-xs text-muted-foreground">
              {attendanceRate}% de presença
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faltas</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {absentAttendances}
            </div>
            <p className="text-xs text-muted-foreground">
              {justifiedAttendances} justificadas, {abonadoAttendances} abonadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Anotações</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{student.notes.length}</div>
            <p className="text-xs text-muted-foreground">
              Registros pedagógicos
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="presenca" className="w-full">
        <TabsList>
          <TabsTrigger value="presenca">Histórico de Presença</TabsTrigger>
          <TabsTrigger value="anotacoes">
            Anotações ({student.notes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="presenca" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Presença</CardTitle>
              <CardDescription>
                Registro de presença do aluno em todas as aulas vinculadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              {attendanceRecords.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">
                  Nenhum registro de presença encontrado
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Data</TableHead>
                          <TableHead>Turma</TableHead>
                          <TableHead>Aula</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Justificativa</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedAttendance.map((attendance) => (
                          <TableRow key={attendance.attendanceId}>
                            <TableCell>{formatDate(attendance.date)}</TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <p className="font-medium">
                                  {attendance.classCode}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {formatStatusLabel(attendance.classStatus)}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="font-medium">
                                {attendance.lessonTitle}
                              </p>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  attendanceStatusVariants[attendance.status] ??
                                  "outline"
                                }
                              >
                                {formatStatusLabel(attendance.status)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {attendance.justification || "-"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {totalAttendancePages > 1 && (
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">
                        Mostrando {startIndex + 1} a{" "}
                        {Math.min(endIndex, attendanceRecords.length)} de{" "}
                        {attendanceRecords.length} registros
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setAttendancePage((current) => current - 1)
                          }
                          disabled={attendancePage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Anterior
                        </Button>
                        <span className="text-sm">
                          Página {attendancePage} de {totalAttendancePages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setAttendancePage((current) => current + 1)
                          }
                          disabled={attendancePage === totalAttendancePages}
                        >
                          Próxima
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anotacoes" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle>Anotações Pedagógicas</CardTitle>
                  <CardDescription>
                    Registre observações sobre o aluno que ajudem no
                    acompanhamento pedagógico
                  </CardDescription>
                </div>
                <Dialog
                  open={isCreateNoteOpen}
                  onOpenChange={(open) => {
                    setIsCreateNoteOpen(open);

                    if (!open) {
                      reset(defaultNoteFormValues);
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4" />
                      Nova anotação
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Nova Anotação Pedagógica</DialogTitle>
                      <DialogDescription>
                        Preencha os campos para registrar uma nova anotação para
                        o aluno.
                      </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleCreateNote} className="space-y-4">
                      {student.classes.length === 0 && (
                        <p className="text-sm text-destructive">
                          Este aluno não possui turma vinculada para receber
                          anotações.
                        </p>
                      )}

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                          <Label htmlFor="note-class">Turma</Label>
                          <Select
                            value={selectedNoteClassId}
                            onValueChange={(value) =>
                              setValue("classId", value, {
                                shouldValidate: true,
                              })
                            }
                          >
                            <SelectTrigger
                              id="note-class"
                              disabled={student.classes.length === 0}
                            >
                              <SelectValue placeholder="Selecione a turma" />
                            </SelectTrigger>
                            <SelectContent>
                              {student.classes.map((classItem) => (
                                <SelectItem
                                  key={classItem.classId}
                                  value={classItem.classId}
                                >
                                  {classItem.classCode}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.classId?.message && (
                            <p className="text-xs text-destructive">
                              {errors.classId.message}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="note-type">Tipo</Label>
                          <Select
                            value={selectedNoteType}
                            onValueChange={(value) =>
                              setValue(
                                "type",
                                value as StudentAcademicProfileNoteType,
                                { shouldValidate: true },
                              )
                            }
                          >
                            <SelectTrigger id="note-type">
                              <SelectValue placeholder="Selecione o tipo" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(noteTypeLabels).map(
                                ([type, label]) => (
                                  <SelectItem key={type} value={type}>
                                    {label}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2 md:col-span-1">
                          <Label htmlFor="note-title">Título</Label>
                          <Input
                            id="note-title"
                            {...register("title")}
                            placeholder="Ex: Participação em aula"
                            maxLength={120}
                          />
                          {errors.title?.message && (
                            <p className="text-xs text-destructive">
                              {errors.title.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="note-observation">Observação</Label>
                        <Textarea
                          id="note-observation"
                          {...register("observation")}
                          placeholder="Descreva a observação pedagógica"
                          className="min-h-28"
                          maxLength={1000}
                        />
                        {errors.observation?.message && (
                          <p className="text-xs text-destructive">
                            {errors.observation.message}
                          </p>
                        )}
                      </div>

                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsCreateNoteOpen(false)}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="submit"
                          disabled={
                            isSubmitting || student.classes.length === 0
                          }
                        >
                          {isSubmitting ? "Salvando..." : "Salvar anotação"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant={noteFilter === "TODOS" ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => setNoteFilter("TODOS")}
                  >
                    Todas
                  </Badge>
                  {uniqueNoteTypes.map((type) => (
                    <Badge
                      key={type}
                      variant={
                        noteFilter === type ? getNoteVariant(type) : "outline"
                      }
                      className="cursor-pointer"
                      onClick={() => setNoteFilter(type)}
                    >
                      {formatNoteType(type)}
                    </Badge>
                  ))}
                </div>

                {filteredNotes.length === 0 ? (
                  <p className="py-8 text-center text-muted-foreground">
                    {noteFilter === "TODOS"
                      ? "Nenhuma anotação registrada ainda"
                      : "Nenhuma anotação encontrada para o filtro selecionado"}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredNotes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg border p-4 transition-colors hover:bg-accent/50"
                      >
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={getNoteVariant(note.type)}>
                              {formatNoteType(note.type)}
                            </Badge>
                            {note.classCode && (
                              <Badge variant="outline">{note.classCode}</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(note.createdAt)}
                          </p>
                        </div>
                        <h4 className="mb-1 font-semibold">{note.title}</h4>
                        <p className="mb-2 text-sm text-muted-foreground">
                          {note.observation}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Por: {note.authorName}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
