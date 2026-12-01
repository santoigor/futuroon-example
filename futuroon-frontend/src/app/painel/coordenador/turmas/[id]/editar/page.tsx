import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ClassRegistrationForm } from "@/components/coordenador/class-registration-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getClassById } from "@/data-access/class";
import { getInstructors } from "@/data-access/instructors";
import { getSyllabusLookup } from "@/data-access/syllabus";
import { statusColors, statusLabels } from "@/lib/helpers/status";

interface PageProps {
  params: Promise<{ id: string }>;
}

function EditClassFallback() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10" />
        <div className="space-y-2">
          <Skeleton className="h-9 w-44" />
          <Skeleton className="h-4 w-80" />
        </div>
      </div>

      <Skeleton className="h-160 w-full" />
    </div>
  );
}

async function EditClassDataSection({ id }: { id: string }) {
  const [classData, instructorsData, syllabusData] = await Promise.all([
    getClassById(id),
    getInstructors(),
    getSyllabusLookup(),
  ]);

  if (!classData.success || !instructorsData.success || !syllabusData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar ementas:{" "}
        {classData.message ?? instructorsData.message ?? syllabusData.message}
      </div>
    );
  }

  const { data: instructors } = instructorsData;

  const { data: syllabuses } = syllabusData;

  const {
    data: { class: classToEdit },
  } = classData;

  const instructorsOptions = instructors.map((instructor) => ({
    id: instructor.id,
    label: instructor.name,
  })) as Options[];

  return (
    <>
      <div className="flex items-center gap-4">
        <Link href={`/painel/coordenador/turmas/${classToEdit.id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold text-foreground">
              Editar Turma
            </h1>
            <Badge variant={statusColors[classToEdit.status]}>
              {statusLabels[classToEdit.status]}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">
            {classToEdit.code} - {classToEdit.syllabusName}
          </p>
        </div>
      </div>

      {/* Form */}
      <ClassRegistrationForm
        classToEdit={classToEdit}
        syllabuses={syllabuses}
        instructors={instructorsOptions}
      />
    </>
  );
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <Suspense fallback={<EditClassFallback />}>
        <EditClassDataSection id={id} />
      </Suspense>
    </div>
  );
}
