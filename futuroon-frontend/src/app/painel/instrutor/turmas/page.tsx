import { GraduationCap } from "lucide-react";
import { SchoolClassCard } from "@/components/instructor/class-card";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getInstructorClasses } from "@/data-access/instructors";

export default async function Page() {
  const instructorClassesData = await getInstructorClasses();

  if (!instructorClassesData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar: {instructorClassesData.message}
      </div>
    );
  }

  const { data: classes } = instructorClassesData;

  const renderTurmas = (
    schoolClasses: InstructorClass[],
    status?: ClassStatus,
  ) => {
    const filteredClasses = status
      ? schoolClasses.filter((c) => c.status === status)
      : schoolClasses;

    if (filteredClasses.length === 0) {
      return (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Nenhuma turma encontrada</p>
            <p className="text-sm text-muted-foreground">
              Não há turmas{" "}
              {status
                ? `com status ${status.toLowerCase().replace("_", " ")}`
                : ""}{" "}
              no momento
            </p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredClasses.map((schoolClass) => (
          <SchoolClassCard key={schoolClass.id} schoolClass={schoolClass} />
        ))}
      </div>
    );
  };

  if (classes.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Minhas Turmas</h2>
          <p className="text-muted-foreground mt-1">
            Gerencie e acompanhe todas as suas turmas
          </p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">
              Você não está alocado em nenhuma turma
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Minhas Turmas</h2>
        <p className="text-muted-foreground mt-1">
          Gerencie e acompanhe todas as suas turmas
        </p>
      </div>

      <Tabs defaultValue="todas" className="w-full">
        <TabsList>
          <TabsTrigger value="todas">Todas</TabsTrigger>
          <TabsTrigger value="planejadas">Planejadas</TabsTrigger>
          <TabsTrigger value="andamento">Em Andamento</TabsTrigger>
          <TabsTrigger value="finalizadas">Finalizadas</TabsTrigger>
        </TabsList>

        <TabsContent value="todas" className="mt-6">
          {renderTurmas(classes)}
        </TabsContent>

        <TabsContent value="planejadas" className="mt-6">
          {renderTurmas(classes, "PLANEJADA")}
        </TabsContent>

        <TabsContent value="andamento" className="mt-6">
          {renderTurmas(classes, "EM_ANDAMENTO")}
        </TabsContent>

        <TabsContent value="finalizadas" className="mt-6">
          {renderTurmas(classes, "CONCLUIDA")}
        </TabsContent>
      </Tabs>
    </div>
  );
}
