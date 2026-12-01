import {
  BookOpen,
  Calendar,
  GraduationCap,
  Mail,
  Phone,
  User,
} from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/ui/back-button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getInstructorDetails } from "@/data-access/instructors";
import { formatDate } from "@/lib/helpers/format-date";
import { handlePhoneMask } from "@/lib/helpers/masks";
import { statusColors, statusLabels } from "@/lib/helpers/status";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  const result = await getInstructorDetails(id);

  if (!result.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar instrutor: {result.message}
      </div>
    );
  }

  const instructor = result.data;
  const { classes } = instructor;

  const activeClasses = classes.filter(
    (schoolClass) => schoolClass.status === "EM_ANDAMENTO",
  ).length;
  const finishedClasses = classes.filter(
    (schoolClass) => schoolClass.status === "CONCLUIDA",
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <BackButton />
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              {instructor.name}
            </h1>
            <p className="text-muted-foreground mt-1">Detalhes do instrutor</p>
          </div>
        </div>
        <Badge
          variant={instructor.isActive ? "success" : "default"}
          className="text-sm px-3 py-1"
        >
          {instructor.isActive ? "Ativo" : "Inativo"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informações Básicas */}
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
                  <p className="font-medium">{instructor.name}</p>
                </div>
                {instructor.socialName && (
                  <div>
                    <p className="text-sm text-muted-foreground">Nome Social</p>
                    <p className="font-medium">{instructor.socialName}</p>
                  </div>
                )}
                {instructor.cpf && (
                  <div>
                    <p className="text-sm text-muted-foreground">CPF</p>
                    <p className="font-medium">{instructor.cpf}</p>
                  </div>
                )}
                {instructor.birthDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Data de Nascimento
                    </p>
                    <p className="font-medium">
                      {formatDate(instructor.birthDate)}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-muted-foreground">
                    Data de Cadastro
                  </p>
                  <p className="font-medium">
                    {formatDate(instructor.createdAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contato */}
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
                  <p className="font-medium">{instructor.email}</p>
                </div>
              </div>
              {instructor.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Telefone</p>
                    <p className="font-medium">
                      {handlePhoneMask(instructor.phone)}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Turmas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Turmas
              </CardTitle>
              <CardDescription>
                {classes.length === 0
                  ? "Nenhuma turma alocada"
                  : `${classes.length} turma(s) alocada(s)`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {classes.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Este instrutor ainda não está alocado em nenhuma turma
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {classes.map((schoolClass) => (
                    <Link
                      key={schoolClass.id}
                      href={`/painel/coordenador/turmas/${schoolClass.id}`}
                      className="block"
                    >
                      <div className="border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{schoolClass.code}</p>
                          <Badge
                            variant={statusColors[schoolClass.status]}
                            className="text-xs"
                          >
                            {statusLabels[schoolClass.status]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {schoolClass.syllabusTitle}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {formatDate(schoolClass.startDate)}
                            {" → "}
                            {formatDate(schoolClass.endDate)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total de Turmas</p>
                <p className="text-2xl font-semibold">{classes.length}</p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground">Turmas Ativas</p>
                <p className="text-2xl font-semibold text-primary">
                  {activeClasses}
                </p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground">
                  Turmas Concluídas
                </p>
                <p className="text-2xl font-semibold text-green-600">
                  {finishedClasses}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
