import { Suspense } from "react";
import { CoordinatorReportsPage } from "@/components/coordenador/coordinator-reports-page";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getClasses } from "@/data-access/class";
import { getStudentsLookup } from "@/data-access/student";

function ReportsLoadingFallback() {
  return (
    <Card>
      <CardContent className="space-y-4 pt-6">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-80 w-full" />
      </CardContent>
    </Card>
  );
}

async function ReportsDataSection() {
  const [classesData, studentsLookupData] = await Promise.all([
    getClasses({ pageSize: 200 }),
    getStudentsLookup(),
  ]);

  if (!classesData.success || !studentsLookupData.success) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-destructive font-medium">
            Erro ao carregar relatórios
          </p>
          <p className="text-muted-foreground mt-1">
            {classesData.message ?? studentsLookupData.message}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <CoordinatorReportsPage
      classes={classesData.data.data}
      students={studentsLookupData.data}
    />
  );
}

export default function RelatoriosPage() {
  return (
    <Suspense fallback={<ReportsLoadingFallback />}>
      <ReportsDataSection />
    </Suspense>
  );
}
