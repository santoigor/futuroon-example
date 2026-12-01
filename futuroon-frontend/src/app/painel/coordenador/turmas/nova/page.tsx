import { Suspense } from "react";
import { ClassRegistrationForm } from "@/components/coordenador/class-registration-form";
import { BackButton } from "@/components/ui/back-button";
import { Skeleton } from "@/components/ui/skeleton";
import { getInstructors } from "@/data-access/instructors";
import { getSyllabusLookup } from "@/data-access/syllabus";

function NewClassFallback() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div className="space-y-2">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-80" />
        </div>
      </div>

      <Skeleton className="h-160 w-full" />
    </div>
  );
}

async function NewClassDataSection() {
  const [instructorsData, syllabusData] = await Promise.all([
    getInstructors(),
    getSyllabusLookup(),
  ]);

  if (!instructorsData.success || !syllabusData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {instructorsData.message ?? syllabusData.message}
      </div>
    );
  }

  const { data: instructors } = instructorsData;

  const { data: syllabuses } = syllabusData;

  const instructorsOptions = instructors.map((instructor) => ({
    id: instructor.id,
    label: instructor.name,
  })) as Options[];

  return (
    <>
      <div className="flex items-center gap-4">
        <BackButton />
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Nova Turma</h1>
          <p className="text-muted-foreground mt-1">
            Preencha os dados para cadastrar uma nova turma
          </p>
        </div>
      </div>
      <ClassRegistrationForm
        syllabuses={syllabuses}
        instructors={instructorsOptions}
      />
    </>
  );
}

export default function Page() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<NewClassFallback />}>
        <NewClassDataSection />
      </Suspense>
    </div>
  );
}
