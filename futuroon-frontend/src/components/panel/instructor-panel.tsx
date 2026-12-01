import { FileText, GraduationCap, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getInstructorClasses,
  getInstructorStats,
} from "@/data-access/instructors";
import { getUser } from "@/data-access/session";
import { SchoolClassCard } from "../instructor/class-card";

export default async function InstructorPanel() {
  const user = (await getUser()) as unknown as User;

  const instructorName = user ? user.name.split(" ")[0] : "Instrutor";

  const instructorsStatsData = await getInstructorStats();

  if (!instructorsStatsData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {instructorsStatsData.message}
      </div>
    );
  }

  const { data: stats } = instructorsStatsData;

  if (stats.activeClasses === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Bem-vindo, {instructorName}!
          </h2>
          <p className="text-muted-foreground mt-1">
            Aqui está um resumo das suas turmas e atividades
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">
              Você não está alocado em nenhuma turma no momento
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Entre em contato com a coordenação para receber suas turmas
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const instructorsStats = [
    {
      title: "Turmas Ativas",
      value: stats.activeClasses.toString(),
      icon: GraduationCap,
    },
    {
      title: "Total de Alunos",
      value: stats.totalStudents.toString(),
      icon: Users,
      description: "Em todas as turmas",
    },
    {
      title: "Diários este Mês",
      value: stats.journalsThisMonth.toString(),
      icon: FileText,
      description: new Date().toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
      }),
    },
    {
      title: "Taxa de Presença",
      value: `${stats.averageAttendance}%`,
      icon: TrendingUp,
      description: "Média geral",
    },
  ];

  const instructorClassesData = await getInstructorClasses();

  if (!instructorClassesData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {instructorClassesData.message}
      </div>
    );
  }

  const { data: classes } = instructorClassesData;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Bem-vindo, {instructorName}!
        </h2>
        <p className="text-muted-foreground mt-1">
          Aqui está um resumo das suas turmas e atividades
        </p>
      </div>

      {/* Card de Aula Agendada para Hoje */}
      {/* {turmaComAulaHoje && (
        <Card className="border-accent bg-accent/5">
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                <div className="h-12 w-12 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-accent mb-1">
                    Sua aula começou!
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Você tem aula agendada para hoje:{" "}
                    <strong>{turmaComAulaHoje.codigo}</strong> -{" "}
                    {turmaComAulaHoje.ementa}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{turmaComAulaHoje.horario}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{turmaComAulaHoje.vagasOcupadas} alunos</span>
                    </div>
                  </div>
                  <Link
                    href={`/painel/instrutor/turmas/${turmaComAulaHoje.id}/diario/novo`}
                  >
                    <Button variant="accent" size="sm">
                      <FileText className="h-4 w-4 mr-2" />
                      Iniciar Diário
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )} */}

      {/* Métricas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {instructorsStats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Minhas Turmas */}
      <div>
        <h3 className="text-2xl font-bold tracking-tight mb-4">
          Minhas Turmas
        </h3>
        {classes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">Nenhuma turma alocada</p>
              <p className="text-sm text-muted-foreground">
                Entre em contato com a coordenação para receber suas turmas
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((schoolClass) => {
              return (
                <SchoolClassCard
                  key={schoolClass.id}
                  schoolClass={schoolClass}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
