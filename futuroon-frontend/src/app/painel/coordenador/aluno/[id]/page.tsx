import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  ClipboardList,
  FileText,
  Link2,
  Mail,
  Phone,
  RefreshCcw,
  User,
} from "lucide-react";
import { Suspense } from "react";
import { LinkStudentClassDialog } from "@/components/coordenador/modal/link-student-class";
import { StudentEditModal } from "@/components/coordenador/modal/student-edit-modal";
import { UpdateStudentStatusDialog } from "@/components/coordenador/modal/update-student-status";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getEducationalLevels,
  getEthnicRacialOptions,
  getGenderIdentities,
  getSexualOrientations,
} from "@/data-access/lookup";
import {
  getStudentAcademicProfileById,
  getStudentById,
} from "@/data-access/student";
import { formatDate } from "@/lib/helpers/format-date";
import { handlePhoneMask } from "@/lib/helpers/masks";
import { statusColors, statusLabels } from "@/lib/helpers/status";

interface PageProps {
  params: Promise<{ id: string }>;
}

function StudentActionsFallback() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="h-10 w-36" />
      <Skeleton className="h-10 w-36" />
      <Skeleton className="h-10 w-36" />
    </div>
  );
}

const attendanceStatusLabels: Record<string, string> = {
  PRESENTE: "Presente",
  FALTA: "Falta",
  FALTA_JUSTIFICADA: "Falta justificada",
};

function getStatusVariant(status: string) {
  const statusKey = status as keyof typeof statusColors;
  return statusColors[statusKey] ?? "outline";
}

function getStatusLabel(status: string) {
  const statusKey = status as keyof typeof statusLabels;

  return (
    statusLabels[statusKey] ??
    status
      .toLowerCase()
      .replaceAll("_", " ")
      .replace(/(^|\s)\S/g, (char) => char.toUpperCase())
  );
}

function getAttendanceStatusLabel(status: string) {
  return attendanceStatusLabels[status] ?? getStatusLabel(status);
}

function isEmergencyContactType(type: string) {
  const normalizedType = type
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

  return (
    normalizedType.includes("EMERGENCY") ||
    normalizedType.includes("EMERGENCIA")
  );
}

function getUpdatePayloadDefaultValues(
  student: StudentResponseDto,
): UpdateStudentDto {
  const personalInformation = student.personalInformation;
  const address = personalInformation?.address;

  return {
    name: student.name,
    socialName: student.socialName || student.name,
    phone: student.phone,
    email: student.email,
    allergies: student.allergies || "Nenhuma",
    status: student.status,
    educationalLevelId:
      student.educationalLevelId ?? student.educationalLevel?.id ?? 1,
    personalInformation: {
      cpf: personalInformation?.cpf || student.cpf || "",
      birthDate: personalInformation?.birthDate || student.birthDate || "",
      disability:
        personalInformation?.disability || student.disability || "Nenhuma",
      ethnicityId: personalInformation?.ethnicityId || 1,
      genderIdentityId: personalInformation?.genderIdentityId || 1,
      sexualOrientationId: personalInformation?.sexualOrientationId || 1,
      address: {
        id: address?.id,
        zipCode: address?.zipCode || "",
        street: address?.street || "",
        number: address?.number || "",
        complement: address?.complement || "",
        neighborhood: address?.neighborhood || "",
        city: address?.city || "",
        state: address?.state || "",
      },
    },
    submittedDocuments: {
      identityCard: student.submittedDocuments?.identityCard ?? false,
      proofOfResidence: student.submittedDocuments?.proofOfResidence ?? false,
      proofOfSchooling: student.submittedDocuments?.proofOfSchooling ?? false,
      other: student.submittedDocuments?.other || "",
    },
    contacts:
      student?.contacts?.length > 0
        ? student.contacts.map((contact) => ({
            id: contact.id,
            name: contact.name,
            relationship: contact.relationship,
            phone: contact.phone,
            type: contact.type,
          }))
        : [
            {
              name: "",
              relationship: "",
              phone: "",
              type: "Responsável legal",
            },
          ],
  };
}

async function StudentActionsSection({
  id,
  student,
}: {
  id: string;
  student: StudentAcademicProfileResponseDto;
}) {
  const [
    studentToEditData,
    educationalLevelsData,
    ethnicRacialData,
    genderIdentitiesData,
    sexualOrientationsData,
  ] = await Promise.all([
    getStudentById(id),
    getEducationalLevels(),
    getEthnicRacialOptions(),
    getGenderIdentities(),
    getSexualOrientations(),
  ]);

  const canEditStudent =
    studentToEditData.success &&
    educationalLevelsData.success &&
    ethnicRacialData.success &&
    genderIdentitiesData.success &&
    sexualOrientationsData.success;
  const canUpdateStudentStatus = studentToEditData.success;

  const editPayloadDefaults = studentToEditData.success
    ? getUpdatePayloadDefaultValues(studentToEditData.data)
    : null;

  return (
    <div className="flex items-center gap-2">
      <LinkStudentClassDialog
        studentId={id}
        studentName={student.studentName}
        defaultClassId={student.classes[0]?.classId}
      >
        <Button variant="outline">
          <Link2 className="mr-2 h-4 w-4" />
          Vincular à turma
        </Button>
      </LinkStudentClassDialog>

      {canUpdateStudentStatus && (
        <UpdateStudentStatusDialog
          studentId={id}
          studentName={student.studentName}
          currentStatus={studentToEditData.data.status}
        >
          <Button variant="outline">
            <RefreshCcw className="mr-2 h-4 w-4" />
            Atualizar status
          </Button>
        </UpdateStudentStatusDialog>
      )}

      {canEditStudent && editPayloadDefaults && (
        <StudentEditModal
          studentId={id}
          defaultValues={editPayloadDefaults}
          educationalLevels={educationalLevelsData.data}
          racialEthnicities={ethnicRacialData.data}
          genderIdentities={genderIdentitiesData.data}
          sexualOrientations={sexualOrientationsData.data}
        />
      )}
    </div>
  );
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
  const personalInformation = student.personalInformation;
  const emergencyContacts = student.contacts.filter((contact) =>
    isEmergencyContactType(contact.type),
  );
  const nonEmergencyContacts = student.contacts.filter(
    (contact) => !isEmergencyContactType(contact.type),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              {student.studentName}
            </h1>
            <p className="mt-1 text-muted-foreground">Detalhes do aluno</p>
          </div>
        </div>
        <Suspense fallback={<StudentActionsFallback />}>
          <StudentActionsSection id={id} student={student} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nome Completo</p>
                  <p className="font-medium">{student.studentName}</p>
                </div>
                {personalInformation?.cpf && (
                  <div>
                    <p className="text-sm text-muted-foreground">CPF</p>
                    <p className="font-medium">{personalInformation.cpf}</p>
                  </div>
                )}
                {personalInformation?.birthDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Data de Nascimento
                    </p>
                    <p className="font-medium">
                      {formatDate(personalInformation.birthDate)}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">
                    Data de Matrícula
                  </p>
                  <p className="font-medium">
                    {formatDate(student.enrolledAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Informações de Contato
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{student.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Telefone</p>
                  <p className="font-medium">
                    {handlePhoneMask(student.phone)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {nonEmergencyContacts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Responsável
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {nonEmergencyContacts.map((contact) => (
                    <div key={contact.id}>
                      <div className="grid gap-4 md:grid-cols-3 md:items-start">
                        <div className="min-w-0">
                          <p className="text-sm text-muted-foreground">Nome</p>
                          <p className="wrap-break-word font-medium">
                            {contact.name}
                          </p>
                        </div>
                        {contact.relationship && (
                          <div className="min-w-0">
                            <p className="text-sm text-muted-foreground">
                              Parentesco
                            </p>
                            <p className="wrap-break-word font-medium capitalize">
                              {contact.relationship}
                            </p>
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm text-muted-foreground">
                            Telefone
                          </p>
                          <p className="wrap-break-word font-medium">
                            {handlePhoneMask(contact.phone)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Turmas e frequências
              </CardTitle>
            </CardHeader>
            <CardContent>
              {student.classes.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhuma turma encontrada.
                </p>
              ) : (
                <div className="space-y-6">
                  {student.classes.map((classItem) => {
                    const totalAttendances = classItem.attendances.length;
                    const presentAttendances = classItem.attendances.filter(
                      (attendance) => attendance.status === "PRESENTE",
                    ).length;
                    const attendancePercent =
                      totalAttendances > 0
                        ? Math.round(
                            (presentAttendances / totalAttendances) * 100,
                          )
                        : 0;

                    return (
                      <div key={classItem.classId} className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="text-sm text-muted-foreground">
                              Código da Turma
                            </p>
                            <p className="font-semibold text-lg">
                              {classItem.classCode}
                            </p>

                            <div className="mt-4">
                              <p className="text-sm text-muted-foreground mb-2">
                                Frequência
                              </p>
                              <div className="flex items-center gap-3">
                                <div className="flex-1 bg-muted rounded-full h-2">
                                  <div
                                    className="bg-green-600 h-2 rounded-full transition-all"
                                    style={{
                                      width: `${attendancePercent}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-sm font-semibold text-green-600 min-w-fit">
                                  {attendancePercent}%
                                </span>
                              </div>
                            </div>
                          </div>
                          <Badge
                            variant={getStatusVariant(classItem.classStatus)}
                            className="mt-1"
                          >
                            {getStatusLabel(classItem.classStatus)}
                          </Badge>
                        </div>

                        {classItem.attendances.length > 0 && (
                          <div className="space-y-2 border-t pt-4">
                            <p className="text-sm font-semibold">
                              Últimas presenças
                            </p>
                            {classItem.attendances
                              .slice(0, 3)
                              .map((attendance) => (
                                <div
                                  key={attendance.attendanceId}
                                  className="rounded-md bg-muted/30 p-2 text-sm"
                                >
                                  <p className="font-medium">
                                    {attendance.lessonTitle}
                                  </p>
                                  <p className="text-muted-foreground">
                                    {formatDate(attendance.date)} •{" "}
                                    {getAttendanceStatusLabel(
                                      attendance.status,
                                    )}
                                  </p>
                                  {attendance.justification && (
                                    <p className="mt-1 text-muted-foreground">
                                      Justificativa: {attendance.justification}
                                    </p>
                                  )}
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5" />
                Notas e avaliações
              </CardTitle>
            </CardHeader>
            <CardContent>
              {student.grades.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Nenhuma avaliação registrada.
                </p>
              ) : (
                <div className="space-y-3">
                  {student.grades.map((grade) => (
                    <div
                      key={grade.studentGradeId}
                      className="space-y-2 rounded-md border p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-medium">{grade.assessmentTitle}</p>
                        <Badge variant="outline">{grade.assessmentType}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Turma: {grade.classCode} • Data:{" "}
                        {formatDate(grade.assessmentDate)}
                      </p>
                      <p className="font-medium">
                        Nota: {grade.score} (peso {grade.weight})
                      </p>
                      {grade.feedback && (
                        <p className="text-sm text-muted-foreground">
                          {grade.feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {student.notes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Anotações de Aula
                </CardTitle>
                <CardDescription>
                  Observações feitas pelos instrutores durante as aulas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {student.notes.map((anotacao) => (
                    <div
                      key={anotacao.id}
                      className="border-l-4 border-primary pl-4 py-2"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium">{anotacao.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(anotacao.createdAt)}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {anotacao.authorName}
                      </p>
                      <p className="text-sm">{anotacao.observation}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {/* Anotações Gerais */}
          {/* <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Anotações Gerais
              </CardTitle>
            </CardHeader>
            <CardContent>
              {student.notes.length > 0 ? (
                <div className="space-y-4">
                  {student.notes.map((anotacao) => (
                    <div key={anotacao.id} className="space-y-2">
                      <div className="flex items-start justify-between">
                        <p className="font-medium text-sm">{anotacao.title}</p>
                        <Badge variant="outline" className="text-xs">
                          {anotacao.type}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(anotacao.createdAt)} - {anotacao.authorName}
                      </p>
                      <p className="text-sm">{anotacao.observation}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Nenhuma anotação geral registrada
                </p>
              )}
            </CardContent>
          </Card> */}

          {/* Informações de Emergência */}
          {(emergencyContacts.length > 0 || student.allergies) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Informações de Emergência
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {emergencyContacts.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-semibold">
                      Contato de Emergência
                    </p>
                    <div className="flex flex-col space-y-3 pl-4">
                      {emergencyContacts.map((contact) => (
                        <div key={contact.id} className="min-w-0">
                          <div className="space-y-3">
                            <div className="min-w-0">
                              <p className="text-sm text-muted-foreground">
                                Nome
                              </p>
                              <p className="wrap-break-word font-medium">
                                {contact.name}
                              </p>
                            </div>
                            {contact.phone && (
                              <div className="min-w-0">
                                <p className="text-sm text-muted-foreground">
                                  Telefone
                                </p>
                                <p className="wrap-break-word font-medium">
                                  {handlePhoneMask(contact.phone)}
                                </p>
                              </div>
                            )}
                            {contact.relationship && (
                              <div className="min-w-0">
                                <p className="text-sm text-muted-foreground">
                                  Parentesco
                                </p>
                                <p className="wrap-break-word font-medium capitalize">
                                  {contact.relationship}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {student.allergies && (
                  <>
                    {emergencyContacts.length > 0 && <Separator />}
                    <div>
                      <p className="mb-2 text-sm font-semibold">
                        Informações de Saúde
                      </p>
                      <div className="space-y-2 pl-4">
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Alergias
                          </p>
                          <p className="font-medium">{student.allergies}</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Endereço</CardTitle>
            </CardHeader>
            <CardContent>
              {personalInformation?.street ? (
                <div className="space-y-2 text-sm">
                  <p>
                    {personalInformation.street}, {personalInformation.number}
                    {personalInformation.complement
                      ? ` - ${personalInformation.complement}`
                      : ""}
                  </p>
                  <p className="text-muted-foreground">
                    {personalInformation.neighborhood} •{" "}
                    {personalInformation.city}/{personalInformation.state}
                  </p>
                  <p className="text-muted-foreground">
                    CEP: {personalInformation.zipCode || "--"}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Endereço não informado.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
