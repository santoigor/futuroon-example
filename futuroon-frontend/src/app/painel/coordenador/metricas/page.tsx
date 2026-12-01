import {
  Award,
  BookOpen,
  GraduationCap,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { Suspense } from "react";
import { EthnicityChart } from "@/components/charts/ethnicity-chart";
import { GenderPieChart } from "@/components/charts/gender-pie-chart";
import { NeighborhoodChart } from "@/components/charts/neighborhood-chart";
import { StudentStatusChart } from "@/components/charts/student-status-chart";
import { MetricsFilter } from "@/components/coordenador/filter/metrics-filter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getCoordinatorDashboardMetrics,
  getCoordinatorDemographicsMetrics,
} from "@/data-access/coordinator";
import { getCoursesLookup } from "@/data-access/course";

interface PageProps {
  searchParams: Promise<SearchParams>;
}

function MetricsFilterFallback() {
  return <Skeleton className="h-32 w-full" />;
}

function MetricsContentFallback() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {[
          "metric-overview-1",
          "metric-overview-2",
          "metric-overview-3",
          "metric-overview-4",
        ].map((key) => (
          <Skeleton key={key} className="h-28 w-full" />
        ))}
      </div>
      <Skeleton className="h-72 w-full" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          "metric-grid-1",
          "metric-grid-2",
          "metric-grid-3",
          "metric-grid-4",
        ].map((key) => (
          <Skeleton key={key} className="h-32 w-full" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  );
}

async function MetricsFilterSection({
  filters,
}: {
  filters: {
    courseId?: string;
    startDate?: string;
    endDate?: string;
  };
}) {
  const coursesResult = await getCoursesLookup();

  return (
    <MetricsFilter
      courses={coursesResult.success ? coursesResult.data : []}
      initialFilters={{
        courseId: filters.courseId ?? "",
        startDate: filters.startDate ?? "",
        endDate: filters.endDate ?? "",
      }}
    />
  );
}

async function MetricsContentSection({
  filters,
}: {
  filters: {
    courseId?: string;
    startDate?: string;
    endDate?: string;
  };
}) {
  const [dashboardResult, demographicsResult] = await Promise.all([
    getCoordinatorDashboardMetrics(filters),
    getCoordinatorDemographicsMetrics(filters),
  ]);

  if (!dashboardResult.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar métricas: {dashboardResult.message}
      </div>
    );
  }

  const dashboard = dashboardResult.data;
  const demographics = demographicsResult.success
    ? demographicsResult.data
    : {
        neighborhoods: [],
        genders: [],
        ethnicities: [],
      };

  const neighborhoodData = [...demographics.neighborhoods]
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)
    .map((item) => [item.label, item.total] as [string, number]);

  const genderData = demographics.genders.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.label] = item.total;
      return acc;
    },
    {},
  );

  const ethnicityData = demographics.ethnicities.reduce<Record<string, number>>(
    (acc, item) => {
      acc[item.label] = item.total;
      return acc;
    },
    {},
  );

  const completedStudents = Math.max(
    dashboard.students.total -
      dashboard.students.active -
      (dashboard.students.dropout ?? 0),
    0,
  );

  const totalAlunos = dashboard.students.total;
  const totalInteressados = dashboard.interestedStudents;
  const percentualConclusao =
    totalAlunos > 0
      ? ((completedStudents / totalAlunos) * 100).toFixed(1)
      : "0";
  const percentualEvasao =
    totalAlunos > 0
      ? (((dashboard.students.dropout ?? 0) / totalAlunos) * 100).toFixed(1)
      : "0";

  const demographicsTotal =
    demographics.genders.reduce((sum, item) => sum + item.total, 0) ||
    dashboard.students.total;

  return (
    <>
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total de Alunos</p>
                <p className="text-2xl font-semibold">{totalAlunos}</p>
              </div>
              <Users className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Taxa de Conclusão
                </p>
                <p className="text-2xl font-semibold text-green-600">
                  {percentualConclusao}%
                </p>
              </div>
              <Award className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Taxa de Evasão</p>
                <p className="text-2xl font-semibold text-orange-600">
                  {percentualEvasao}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Interessados</p>
                <p className="text-2xl font-semibold text-accent">
                  {totalInteressados}
                </p>
              </div>
              <Users className="h-8 w-8 text-accent opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Distribuição por Bairro</CardTitle>
        </CardHeader>
        <CardContent>
          <NeighborhoodChart
            neighborhoodData={neighborhoodData}
            totalStudents={dashboard.students.total}
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turmas</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.classes.total}</div>
            <p className="text-xs text-muted-foreground">Total de turmas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alunos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.students.total}</div>
            <p className="text-xs text-muted-foreground">Total de alunos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instrutores</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboard.instructors}</div>
            <p className="text-xs text-muted-foreground">Equipe docente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interessados</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dashboard.interestedStudents}
            </div>
            <p className="text-xs text-muted-foreground">Potenciais alunos</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status das Turmas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Ativas</span>
              <Badge variant="default">{dashboard.classes.active}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Planejadas</span>
              <Badge variant="outline">{dashboard.classes.planned ?? 0}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status dos Alunos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Ativos</span>
              <Badge variant="default">{dashboard.students.active}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Evadidos</span>
              <Badge variant="destructive">
                {dashboard.students.dropout ?? 0}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Gênero</CardTitle>
          </CardHeader>
          <CardContent>
            <GenderPieChart genderData={genderData} total={demographicsTotal} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Etnia</CardTitle>
          </CardHeader>
          <CardContent>
            <EthnicityChart
              ethnicityData={ethnicityData}
              total={demographicsTotal}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status dos Alunos</CardTitle>
          </CardHeader>
          <CardContent>
            <StudentStatusChart
              activeStudents={dashboard.students.active}
              completedStudents={completedStudents}
              dropoutStudents={dashboard.students.dropout ?? 0}
              totalEnrolledStudents={dashboard.students.total}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

export default async function Page({ searchParams }: PageProps) {
  const { courseId, startDate, endDate } = await searchParams;

  const filters = {
    courseId,
    startDate,
    endDate,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Métricas</h1>
        <p className="text-muted-foreground mt-1">
          Indicadores quantitativos e demográficos da operação
        </p>
      </div>

      <Suspense fallback={<MetricsFilterFallback />}>
        <MetricsFilterSection filters={filters} />
      </Suspense>

      <Suspense fallback={<MetricsContentFallback />}>
        <MetricsContentSection filters={filters} />
      </Suspense>
    </div>
  );
}
