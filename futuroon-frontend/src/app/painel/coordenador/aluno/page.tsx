import { Plus } from "lucide-react";
import Link from "next/link";
import { StudentsFilter } from "@/components/coordenador/filter/students-filter";
import { StudentsTable } from "@/components/coordenador/students-table";
import { Button } from "@/components/ui/button";
import { getStudents } from "@/data-access/student";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: StudentStatus;
  }>;
}) {
  const { page, search, status } = await searchParams;
  const currentPage = Number(page) || 0;

  const students = await getStudents({
    page: currentPage,
    search,
    status,
  });

  if (!students.success || !students.data) return <p>{students.message}</p>;

  const { data } = students;

  const meta = {
    currentPage: data.page,
    totalPages: data.totalPages,
    totalItems: data.total,
    pageSize: data.pageSize,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Alunos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie todos os alunos matriculados
          </p>
        </div>
        <Link href="/painel/coordenador/aluno/cadastro">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Aluno
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <StudentsFilter showStatusFilter />

      {/* Statistics */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-semibold">0</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ativos</p>
                <p className="text-2xl font-semibold text-green-600">0</p>
              </div>
              <Users className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Concluídos</p>
                <p className="text-2xl font-semibold text-accent">0</p>
              </div>
              <Users className="h-8 w-8 text-accent opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Evadidos</p>
                <p className="text-2xl font-semibold text-destructive">0</p>
              </div>
              <Users className="h-8 w-8 text-destructive opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div> */}

      {/* Table */}
      <StudentsTable students={data.data} meta={meta} />
    </div>
  );
}
