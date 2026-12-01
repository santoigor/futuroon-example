import { DetailedClass } from "@/components/coordenador/class-detailed";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { getClassById, getStudentsInClass } from "@/data-access/class";
import { getSyllabusById } from "@/data-access/syllabus";
import { statusColors, statusLabels } from "@/lib/helpers/status";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const classData = await getClassById(id);

  if (!classData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {classData.message}
      </div>
    );
  }

  const { data: detailedClass } = classData;

  const syllabusData = await getSyllabusById(detailedClass.class.syllabusId);

  if (!syllabusData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {syllabusData.message}
      </div>
    );
  }

  const { data: syllabus } = syllabusData;

  const studentsData = await getStudentsInClass(id);

  if (!studentsData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar ementas: {studentsData.message}
      </div>
    );
  }

  const { data: students } = studentsData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold text-foreground">
                {detailedClass.class.code}
              </h1>
              <Badge variant={statusColors[detailedClass.class.status]}>
                {statusLabels[detailedClass.class.status]}
              </Badge>
            </div>
            {/* <p className="text-muted-foreground mt-1">{detailedClass.}</p> */}
          </div>
        </div>
      </div>

      <DetailedClass
        detailedClass={detailedClass}
        instructor={detailedClass.instructor}
        syllabus={syllabus}
        students={students}
      />
    </div>
  );
}
