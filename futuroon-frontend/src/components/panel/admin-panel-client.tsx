"use client";

import {
  Award,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  FileDown,
  Filter,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ExportConfigModal } from "@/components/admin/modals/export-config-modal";
import { EthnicityChart } from "@/components/charts/ethnicity-chart";
import { GenderPieChart } from "@/components/charts/gender-pie-chart";
import { NeighborhoodChart } from "@/components/charts/neighborhood-chart";
import { RetentionChart } from "@/components/charts/retention-chart";
import { StudentStatusChart } from "@/components/charts/student-status-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaQuery } from "@/hooks/use-media-query";

interface AdminPanelClientProps {
  dashboard: AdminDashboardResponse;
  demographics: AdminDemographicsResponse;
  courses: Course[];
  initialFilters: {
    courseId: string;
    startDate: string;
    endDate: string;
  };
}

export function AdminPanelClient({
  dashboard,
  demographics,
  courses,
  initialFilters,
}: AdminPanelClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const startDateRef = useRef<HTMLInputElement | null>(null);
  const endDateRef = useRef<HTMLInputElement | null>(null);
  const courseIdRef = useRef(initialFilters.courseId);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [exportModalOpen, setExportModalOpen] = useState(false);

  useEffect(() => {
    setIsOpen(isDesktop);
  }, [isDesktop]);

  useEffect(() => {
    const currentStartDate = searchParams.get("startDate") ?? "";
    const currentEndDate = searchParams.get("endDate") ?? "";

    courseIdRef.current = searchParams.get("courseId") ?? "";

    if (startDateRef.current) {
      startDateRef.current.value = currentStartDate;
    }

    if (endDateRef.current) {
      endDateRef.current.value = currentEndDate;
      endDateRef.current.min = currentStartDate;
    }
  }, [searchParams]);

  const courseId = searchParams.get("courseId") ?? "";
  const startDate = searchParams.get("startDate") ?? "";
  const endDate = searchParams.get("endDate") ?? "";
  const activeFiltersCount = [courseId, startDate, endDate].filter(
    Boolean,
  ).length;
  const hasActiveFilters = activeFiltersCount > 0;

  const handleApplyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    const nextCourseId = courseIdRef.current;
    const nextStartDate = startDateRef.current?.value ?? "";
    const nextEndDate = endDateRef.current?.value ?? "";

    if (nextCourseId) {
      params.set("courseId", nextCourseId);
    } else {
      params.delete("courseId");
    }

    if (nextStartDate) {
      params.set("startDate", nextStartDate);
    } else {
      params.delete("startDate");
    }

    if (nextEndDate) {
      params.set("endDate", nextEndDate);
    } else {
      params.delete("endDate");
    }

    router.push(
      params.size > 0 ? `${pathname}?${params.toString()}` : pathname,
    );
  };

  const handleClearFilters = () => {
    courseIdRef.current = "";

    if (startDateRef.current) {
      startDateRef.current.value = "";
    }

    if (endDateRef.current) {
      endDateRef.current.value = "";
      endDateRef.current.min = "";
    }

    router.push(pathname);
  };

  const kpiCards = [
    {
      title: "Total de Alunos",
      value: dashboard.totalStudents,
      subtitle: "Alunos cadastrados",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      trend: null,
      trendUp: null,
    },
    {
      title: "Taxa de Conclusão",
      value: `${dashboard.completionRate.toFixed(1)}%`,
      subtitle: "Alunos concluídos",
      icon: Award,
      color: "text-green-600",
      bgColor: "bg-green-50",
      trend: null,
      trendUp: null,
    },
    {
      title: "Taxa de Evasão",
      value: `${dashboard.dropoutRate.toFixed(1)}%`,
      subtitle: "Alunos evadidos",
      icon: TrendingDown,
      color: "text-red-600",
      bgColor: "bg-red-50",
      trend: null,
      trendUp: null,
    },
    {
      title: "Horas Ministradas",
      value: dashboard.totalHoursTaught,
      subtitle: "Carga horária total",
      icon: Clock,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      trend: null,
      trendUp: null,
    },
  ];

  const classMetrics = [
    {
      label: "Planejadas",
      count: dashboard.classDistribution.planned,
      variant: "default" as const,
      color: "text-gray-600",
    },
    {
      label: "Em Andamento",
      count: dashboard.classDistribution.inProgress,
      variant: "default" as const,
      color: "text-blue-600",
    },
    {
      label: "Finalizadas",
      count: dashboard.classDistribution.finished,
      variant: "success" as const,
      color: "text-green-600",
    },
  ];

  const completedStudentsCount = Math.round(
    (dashboard.totalStudents * dashboard.completionRate) / 100,
  );
  const dropoutStudentsCount = Math.round(
    (dashboard.totalStudents * dashboard.dropoutRate) / 100,
  );
  const activeStudentsCount = Math.max(
    dashboard.totalStudents - completedStudentsCount - dropoutStudentsCount,
    0,
  );

  const averageHoursPerInstructor =
    dashboard.team.instructors > 0
      ? (dashboard.totalHoursTaught / dashboard.team.instructors).toFixed(1)
      : "0";

  const hasInstructorPerformanceData = false;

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

  const demographicsTotal =
    demographics.genders.reduce((sum, item) => sum + item.total, 0) ||
    dashboard.totalStudents;

  const handleDownloadPDF = () => {
    setExportModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Painel de Impacto
          </h1>
          <p className="text-gray-600 mt-1">
            Visão geral das métricas e indicadores da organização
          </p>
        </div>
        <Button
          onClick={handleDownloadPDF}
          variant="default"
          size="default"
          className="gap-2"
        >
          <FileDown className="w-4 h-4" />
          Baixar PDF para Investidor
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium">Filtros</h3>
              {hasActiveFilters && (
                <span className="text-xs text-muted-foreground">
                  ({activeFiltersCount} ativo
                  {activeFiltersCount > 1 ? "s" : ""})
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
              className="gap-2"
            >
              {isOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>

          {isOpen && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <p className="text-sm font-medium">Módulo</p>
                <Select
                  key={`course-${courseId || "all"}`}
                  defaultValue={courseId || "all"}
                  onValueChange={(value) => {
                    courseIdRef.current = value === "all" ? "" : value;
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os módulos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={String(course.id)}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <FormField
                label="Data Inicial"
                type="date"
                defaultValue={startDate}
                ref={startDateRef}
                onChange={(event) => {
                  if (endDateRef.current) {
                    endDateRef.current.min = event.target.value;
                    if (
                      endDateRef.current.value &&
                      endDateRef.current.value < event.target.value
                    ) {
                      endDateRef.current.value = "";
                    }
                  }
                }}
              />

              <FormField
                label="Data Final"
                type="date"
                defaultValue={endDate}
                ref={endDateRef}
                min={startDate}
              />

              <div className="space-y-2">
                <p className="invisible text-sm font-medium">Ações</p>
                <div className="flex gap-2">
                  <Button
                    onClick={handleApplyFilters}
                    className="flex-1"
                    size="default"
                    type="button"
                  >
                    Aplicar
                  </Button>
                  {hasActiveFilters && (
                    <Button
                      onClick={handleClearFilters}
                      variant="outline"
                      size="icon"
                      type="button"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="project" className="space-y-4">
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto p-1">
          <TabsTrigger value="project">Métricas do Projeto</TabsTrigger>
          <TabsTrigger value="students">Métricas de Alunos</TabsTrigger>
          {hasInstructorPerformanceData && (
            <TabsTrigger value="instructors">
              Desempenho dos Instrutores
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="project" className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Card
                  key={kpi.title}
                  className="transition-shadow hover:shadow-md"
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      {kpi.title}
                    </CardTitle>
                    <div className={`${kpi.bgColor} rounded-lg p-2`}>
                      <Icon className={`h-4 w-4 ${kpi.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900">
                      {kpi.value}
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{kpi.subtitle}</p>
                    {kpi.trend && (
                      <div className="mt-2 flex items-center">
                        {kpi.trendUp !== null &&
                          (kpi.trendUp ? (
                            <TrendingUp className="mr-1 h-3 w-3 text-green-600" />
                          ) : (
                            <TrendingDown className="mr-1 h-3 w-3 text-red-600" />
                          ))}
                        <span
                          className={`text-xs ${
                            kpi.trendUp === null
                              ? "text-gray-500"
                              : kpi.trendUp
                                ? "text-green-600"
                                : "text-red-600"
                          }`}
                        >
                          {kpi.trend}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  Distribuição de Turmas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-3">
                    {classMetrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm text-gray-600">
                          {metric.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${metric.color}`}
                          >
                            {metric.count}
                          </span>
                          <Badge variant={metric.variant}>{metric.count}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-blue-600" />
                  Equipe
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded bg-white p-2">
                        <UserPlus className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Usuários
                        </p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-blue-600">
                      {dashboard.team.coordinators}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-purple-50 p-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded bg-white p-2">
                        <Users className="h-4 w-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Instrutores
                        </p>
                      </div>
                    </div>
                    <span className="text-xl font-bold text-purple-600">
                      {dashboard.team.instructors}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                Retenção vs Evasão (Últimos 6 Meses)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RetentionChart data={dashboard.retentionVsDropout} />
              <div className="mt-4 rounded-lg bg-gray-50 p-4">
                <p className="text-xs text-gray-600">
                  <strong>Legenda:</strong> Este gráfico mostra a evolução dos
                  alunos por mês de cadastro. Barras verdes representam alunos
                  que concluíram os módulos, barras azuis mostram alunos ainda
                  ativos, e barras vermelhas indicam alunos que evadiram.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">
                  Total de Alunos
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {dashboard.totalStudents}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">
                  Taxa de Conclusão
                </p>
                <p className="mt-2 text-3xl font-bold text-green-600">
                  {dashboard.completionRate.toFixed(1)}%
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">
                  Taxa de Evasão
                </p>
                <p className="mt-2 text-3xl font-bold text-red-600">
                  {dashboard.dropoutRate.toFixed(1)}%
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Alunos por Bairro
              </CardTitle>
            </CardHeader>
            <CardContent>
              <NeighborhoodChart
                neighborhoodData={neighborhoodData}
                totalStudents={Math.max(demographicsTotal, 1)}
              />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Alunos por Gênero
                </CardTitle>
              </CardHeader>
              <CardContent>
                <GenderPieChart
                  genderData={genderData}
                  total={Math.max(demographicsTotal, 1)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Alunos por Etnia
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EthnicityChart
                  ethnicityData={ethnicityData}
                  total={Math.max(demographicsTotal, 1)}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Status dos Alunos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <StudentStatusChart
                  activeStudents={activeStudentsCount}
                  completedStudents={completedStudentsCount}
                  dropoutStudents={dropoutStudentsCount}
                  totalEnrolledStudents={dashboard.totalStudents}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {hasInstructorPerformanceData && (
          <TabsContent value="instructors" className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm font-medium text-muted-foreground">
                    Instrutores
                  </p>
                  <p className="mt-2 text-3xl font-bold">
                    {dashboard.team.instructors}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm font-medium text-muted-foreground">
                    Horas Ministradas
                  </p>
                  <p className="mt-2 text-3xl font-bold">
                    {dashboard.totalHoursTaught}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm font-medium text-muted-foreground">
                    Turmas em Andamento
                  </p>
                  <p className="mt-2 text-3xl font-bold text-blue-600">
                    {dashboard.classDistribution.inProgress}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm font-medium text-muted-foreground">
                    Média de Horas por Instrutor
                  </p>
                  <p className="mt-2 text-3xl font-bold text-purple-600">
                    {averageHoursPerInstructor}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Turmas por Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {classMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <p className="text-sm font-medium text-gray-700">
                        {metric.label}
                      </p>
                      <Badge variant={metric.variant}>{metric.count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Modal de configuracao de exportacao */}
      <ExportConfigModal
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        courses={courses}
      />
    </div>
  );
}
