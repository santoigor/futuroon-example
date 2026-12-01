import { JournalClassForm } from "@/components/instructor/journal-class-form";
import { BackButton } from "@/components/ui/back-button";
import { getInstructorSchoolClass } from "@/data-access/instructors";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const classData = await getInstructorSchoolClass(id);

  if (!classData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar turma: {classData.message}
      </div>
    );
  }

  const { data: schoolClass } = classData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-start gap-4">
        <BackButton />

        <div className="flex gap-2">
          <h2 className="text-3xl font-bold tracking-tight">
            Lançar Novo Diário
          </h2>
          <p className="text-muted-foreground mt-1">
            {schoolClass.code} - {schoolClass.syllabusTitle}
          </p>
        </div>
      </div>

      {/* Formulário */}
      <JournalClassForm
        classId={id}
        lessons={schoolClass.lessons}
        students={schoolClass.students}
      />
    </div>
  );
}
