import { SyllabusRegistrationForm } from "@/components/coordenador/syllabus-registration-form";
import { BackButton } from "@/components/ui/back-button";
import { getCourses } from "@/data-access/course";
import { getTags } from "@/data-access/tag";

export default async function Page() {
  const [coursesData, courseTagsData] = await Promise.all([
    getCourses(),
    getTags(),
  ]);

  if (!coursesData.success || !courseTagsData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar módulos:{" "}
        {coursesData.success ? courseTagsData.message : coursesData.message}
      </div>
    );
  }

  const courses = coursesData.data;
  const courseTags = courseTagsData.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <BackButton />
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Nova Ementa
          </h1>
          <p className="text-muted-foreground mt-1">
            Crie uma nova ementa com aulas e objetivos
          </p>
        </div>
      </div>

      <SyllabusRegistrationForm courses={courses} courseTags={courseTags} />
    </div>
  );
}
