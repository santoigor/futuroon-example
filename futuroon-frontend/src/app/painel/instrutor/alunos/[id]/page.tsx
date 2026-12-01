import { AlertCircle } from "lucide-react";
import { StudentAcademicProfile } from "@/components/instructor/student-academic-profile";
import { BackButton } from "@/components/ui/back-button";
import { getStudentAcademicProfileById } from "@/data-access/student";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const studentData = await getStudentAcademicProfileById(id);

  if (!studentData.success) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center">
        <AlertCircle className="mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="mb-2 text-2xl font-semibold">Aluno não encontrado</h2>
        <p className="mb-4 text-muted-foreground">{studentData.message}</p>
      </div>
    );
  }

  const student = studentData.data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <BackButton />
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            {student.studentName}
          </h1>
          <p className="mt-1 text-muted-foreground">Histórico acadêmico</p>
        </div>
      </div>

      <StudentAcademicProfile student={student} />
    </div>
  );
}
