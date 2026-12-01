import { BookOpen } from "lucide-react";
import { Suspense } from "react";
import { SyllabusRegistrationForm } from "@/components/coordenador/syllabus-registration-form";
import { BackButton } from "@/components/ui/back-button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getCourses } from "@/data-access/course";
import { getSyllabusById } from "@/data-access/syllabus";
import { getTags } from "@/data-access/tag";

interface PageProps {
  params: Promise<{ id: string }>;
}

function EditSyllabusFallback() {
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <Skeleton className="h-105 w-full" />
      </CardContent>
    </Card>
  );
}

async function EditSyllabusDataSection({ id }: { id: string }) {
  const [coursesData, courseTagsData, syllabusData] = await Promise.all([
    getCourses(),
    getTags(),
    getSyllabusById(id),
  ]);

  if (!syllabusData.success) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <BookOpen className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-lg font-medium mb-2">
                Ementa não encontrada
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {syllabusData.message}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!coursesData.success || !courseTagsData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar módulos:{" "}
        {coursesData.success ? courseTagsData.message : coursesData.message}
      </div>
    );
  }

  const { data: courses } = coursesData;

  const { data: courseTags } = courseTagsData;

  const { data: syllabus } = syllabusData;

  return (
    <>
      <div className="flex items-center gap-4">
        <BackButton />
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Editar Ementa
          </h1>
          <p className="text-muted-foreground mt-1">{syllabus.title}</p>
        </div>
      </div>
      <SyllabusRegistrationForm
        courses={courses}
        courseTags={courseTags}
        syllabus={syllabus}
      />
    </>
  );
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="space-y-6">
      <Suspense fallback={<EditSyllabusFallback />}>
        <EditSyllabusDataSection id={id} />
      </Suspense>
    </div>
  );
}
