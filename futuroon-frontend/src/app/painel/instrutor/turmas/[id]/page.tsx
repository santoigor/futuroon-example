import { Calendar } from "lucide-react";
import { ClassActionButtons } from "@/components/instructor/class-action-buttons";
import { ClassAssessmentsTable } from "@/components/instructor/class-assessments-table";
import { StudentsTable } from "@/components/instructor/students-table";
import { SyllabusProgress } from "@/components/instructor/syllabus-progress";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getClassAssessments,
  getInstructorSchoolClass,
} from "@/data-access/instructors";
import { getSyllabusById } from "@/data-access/syllabus";
import { statusColors, statusLabels } from "@/lib/helpers/status";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const classData = await getInstructorSchoolClass(id);

  if (!classData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {classData.message}
      </div>
    );
  }

  const { data: schoolClass } = classData;

  const syllabusData = schoolClass.syllabusId
    ? await getSyllabusById(schoolClass.syllabusId)
    : null;
  const assessmentsData = await getClassAssessments(id);

  const syllabus = syllabusData?.success ? syllabusData.data : undefined;

  // Prefer dedicated endpoint for assessments to avoid payload drift in class detail
  const assessments = assessmentsData.success
    ? assessmentsData.data
    : (schoolClass.assessments ?? []);
  const students = schoolClass.students ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex gap-2 items-start">
        <BackButton />

        <div className="flex items-start gap-4 justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {schoolClass.code}
            </h2>
            <p className="text-muted-foreground mt-1">
              {schoolClass.syllabusTitle}
            </p>
          </div>
          <Badge variant={statusColors[schoolClass.status]}>
            {statusLabels[schoolClass.status]}
          </Badge>
        </div>
      </div>

      {/* Action Buttons */}
      <ClassActionButtons
        classId={id}
        assessments={assessments}
        students={students}
      />

      {/* Informações da Turma */}
      <Card>
        <CardHeader>
          <CardTitle>Informações da Turma</CardTitle>
          <CardDescription>Detalhes e configurações</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Período</p>
              <p className="text-sm text-muted-foreground">
                {new Date(schoolClass.startDate).toLocaleDateString("pt-BR")}{" "}
                até {new Date(schoolClass.endDate).toLocaleDateString("pt-BR")}
              </p>
            </div>
          </div>

          {/* <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Horário</p>
              <p className="text-sm text-muted-foreground">
                {schoolClass.horario} - {schoolClass.diasSemana.join(", ")}
              </p>
            </div>
          </div> */}

          {/* {schoolClass. && (
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Sala</p>
                <p className="text-sm text-muted-foreground">
                  {schoolClass.sala}
                </p>
              </div>
            </div>
          )} */}

          {/* <div className="flex items-start gap-3">
            <Users className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Vagas</p>
              <p className="text-sm text-muted-foreground">
                {schoolClass.vagasOcupadas} de {schoolClass.vagasTotal} ocupadas
              </p>
            </div>
          </div> */}

          {/* <div className="flex items-start gap-3">
            <User className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Instrutor</p>
              <p className="text-sm text-muted-foreground">
                {schoolClass.?.nome || schoolClass.instrutor}
              </p>
            </div>
          </div> */}

          {/* {schoolClass. && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium mb-1">Observações</p>
                <p className="text-sm text-muted-foreground">
                  {schoolClass.observacoes}
                </p>
              </div>
            </>
          )} */}
        </CardContent>
      </Card>

      {/* Progresso da Ementa */}
      <SyllabusProgress schoolClass={schoolClass} syllabus={syllabus} />

      {/* Avaliações */}
      <ClassAssessmentsTable assessments={assessments} />

      {/* Alunos Matriculados */}
      <StudentsTable students={students} />
    </div>
  );
}
