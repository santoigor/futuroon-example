import { CalendarDays, FileEdit, Users } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getInstructorClassJournals,
  getInstructorSchoolClass,
} from "@/data-access/instructors";
import { formatDate } from "@/lib/helpers/format-date";

interface PageProps {
  params: Promise<{ id: string }>;
}

function JournalsFallback() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

async function ClassHeader({ id }: { id: string }) {
  const classData = await getInstructorSchoolClass(id);

  if (!classData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {classData.message}
      </div>
    );
  }

  const { data: schoolClass } = classData;

  return (
    <div className="flex items-start gap-2">
      <BackButton />

      <div className="flex w-full items-start justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Diários de Aula</h2>
          <p className="text-muted-foreground mt-1">
            {schoolClass.code} - {schoolClass.syllabusTitle}
          </p>
        </div>
        <Link href={`/painel/instrutor/turmas/${id}/diario/novo`}>
          <Button variant="default">
            <FileEdit className="mr-2 h-4 w-4" />
            Lançar Novo Diário
          </Button>
        </Link>
      </div>
    </div>
  );
}

async function JournalsList({ id }: { id: string }) {
  const journalsData = await getInstructorClassJournals(id);

  if (!journalsData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar diários: {journalsData.message}
      </div>
    );
  }

  const { data: journals } = journalsData;

  const getJournalRouteId = (journal: InstructorJournalListItem) =>
    journal.journalId ?? journal.id ?? journal.lessonId;

  return (
    <>
      {journals.length === 0 ? (
        <div className="rounded-md border border-border bg-card p-6 text-sm text-muted-foreground">
          Nenhum diário lançado para esta turma ainda.
        </div>
      ) : (
        <div className="space-y-3">
          {journals.map((journal) => {
            const journalRouteId = getJournalRouteId(journal);
            const attendances = journal.attendances ?? [];
            const presentCount = attendances.filter(
              (attendance) => attendance.status === "PRESENTE",
            ).length;

            return (
              <Link
                key={`${journal.lessonId}-${journal.date}-${journalRouteId}`}
                href={`/painel/instrutor/turmas/${id}/diario/${journalRouteId}`}
                className="block rounded-md border border-border bg-card p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outlinePrimary">{journal.type}</Badge>
                      <span className="text-sm text-muted-foreground inline-flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {formatDate(journal.date)}
                      </span>
                    </div>
                    <p className="text-sm font-medium">{journal.summary}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {journal.content}
                    </p>
                  </div>

                  <div className="text-xs text-muted-foreground inline-flex items-center gap-1 whitespace-nowrap">
                    <Users className="h-4 w-4" />
                    {presentCount}/{attendances.length} presentes
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <Suspense fallback={<JournalsFallback />}>
        <ClassHeader id={id} />
      </Suspense>

      <Suspense fallback={<JournalsFallback />}>
        <JournalsList id={id} />
      </Suspense>
    </div>
  );
}
