import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { SyllabusFilter } from "@/components/coordenador/filter/syllabus-filter";
import { SyllabusesList } from "@/components/coordenador/syllabuses-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCoursesLookup } from "@/data-access/course";
import { getSyllabuses } from "@/data-access/syllabus";

interface PageProps {
  searchParams: Promise<SearchParams>;
}

function SyllabusesFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

async function SyllabusesDataSection({ params }: { params: SearchParams }) {
  const { page, title, courseId } = params;

  const [coursesData, syllabusData] = await Promise.all([
    getCoursesLookup(),
    getSyllabuses({
      page,
      title,
      courseId,
    }),
  ]);

  if (!syllabusData.success || !coursesData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar ementas: {syllabusData.message ?? coursesData.message}
      </div>
    );
  }

  const { data: syllabuses } = syllabusData;
  const { data: courses } = coursesData;

  const meta = {
    currentPage: syllabuses.page,
    totalPages: syllabuses.totalPages,
    totalItems: syllabuses.total,
    pageSize: syllabuses.pageSize,
  };

  return (
    <>
      <SyllabusFilter courses={courses} />

      <SyllabusesList syllabuses={syllabuses.data} meta={meta} />
    </>
  );
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Gestão de Ementas
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os currículos e conteúdos programáticos dos módulos
          </p>
        </div>
        <Link href="/painel/coordenador/ementas/nova">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nova Ementa
          </Button>
        </Link>
      </div>

      <Suspense fallback={<SyllabusesFallback />}>
        <SyllabusesDataSection params={params} />
      </Suspense>
    </div>
  );
}
