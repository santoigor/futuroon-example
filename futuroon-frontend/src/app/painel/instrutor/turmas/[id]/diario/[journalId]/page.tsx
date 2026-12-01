import { Suspense } from "react";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getInstructorJournalById,
  getInstructorSchoolClass,
} from "@/data-access/instructors";
import { formatDate } from "@/lib/helpers/format-date";

interface PageProps {
  params: Promise<{ id: string; journalId: string }>;
}

const attendanceLabels: Record<JournalAttendanceStatus, string> = {
  PRESENTE: "Presente",
  AUSENTE: "Ausente",
  JUSTIFICADO: "Justificado",
  ABONADO: "Abonado",
};

const attendanceVariant: Record<
  JournalAttendanceStatus,
  "success" | "destructive" | "warning" | "secondary"
> = {
  PRESENTE: "success",
  AUSENTE: "destructive",
  JUSTIFICADO: "warning",
  ABONADO: "secondary",
};

function JournalDetailFallback() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}

async function JournalDetailSection({
  id,
  journalId,
}: {
  id: string;
  journalId: string;
}) {
  const [classData, journalData] = await Promise.all([
    getInstructorSchoolClass(id),
    getInstructorJournalById(journalId),
  ]);

  if (!classData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar turma: {classData.message}
      </div>
    );
  }

  if (!journalData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar diário: {journalData.message}
      </div>
    );
  }

  const { data: schoolClass } = classData;
  const { data: journal } = journalData;
  const attendances = journal.attendances ?? [];
  const studentsByEnrollmentId = new Map(
    schoolClass.students.map((student) => [
      student.enrollmentId,
      student.studentName,
    ]),
  );

  return (
    <>
      <div className="flex gap-4 flex-start">
        <BackButton />

        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Detalhes do Diário
          </h2>
          <p className="text-muted-foreground mt-1">
            {schoolClass.code} - {schoolClass.syllabusTitle}
          </p>
          <p className="text-sm text-muted-foreground">
            Aula de {formatDate(journal.date)}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Resumo da Aula</CardTitle>
          <CardDescription>
            Informações gerais do diário selecionado
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outlinePrimary">{journal.type}</Badge>
            <span className="text-sm text-muted-foreground">
              Aula da ementa: {journal.lessonId}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Conteúdo</p>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {journal.content}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Resumo</p>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {journal.summary}
            </p>
          </div>

          {journal.observations ? (
            <div className="space-y-2">
              <p className="text-sm font-medium">Observações</p>
              <p className="text-sm text-muted-foreground whitespace-pre-line">
                {journal.observations}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Presença</CardTitle>
          <CardDescription>
            Registros de presença vinculados ao diário
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Justificativa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendances.map((attendance) => (
                <TableRow key={attendance.enrollmentId}>
                  <TableCell className="font-medium">
                    {studentsByEnrollmentId.get(attendance.enrollmentId) ||
                      attendance.enrollmentId}
                  </TableCell>
                  <TableCell>
                    <Badge variant={attendanceVariant[attendance.status]}>
                      {attendanceLabels[attendance.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {attendance.justification || "Sem justificativa"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

export default async function Page({ params }: PageProps) {
  const { id, journalId } = await params;

  return (
    <div className="space-y-6">
      <Suspense fallback={<JournalDetailFallback />}>
        <JournalDetailSection id={id} journalId={journalId} />
      </Suspense>
    </div>
  );
}
