import { GraduationCap, UserPlus, Users } from "lucide-react";
import { InstructorsFilter } from "@/components/coordenador/filter/instructors-filter";
import { InstructorsTable } from "@/components/coordenador/instructors-table";
import { Card, CardContent } from "@/components/ui/card";
import { CopyLinkButton } from "@/components/ui/copy-link-button";
import { getInstructorsDirectory } from "@/data-access/instructors";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
  }>;
}) {
  const { page, search, status } = await searchParams;
  const currentPage = Number(page) || 0;

  const instructors = await getInstructorsDirectory({
    page: currentPage,
    search,
    status,
  });

  if (!instructors.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar instrutores: {instructors.message}
      </div>
    );
  }

  const { data } = instructors;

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
          <h1 className="text-3xl font-semibold text-foreground">
            Instrutores
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie todos os instrutores cadastrados
          </p>
        </div>
        <CopyLinkButton
          linkPath="/cadastro/voluntario"
          buttonText="Novo Instrutor"
          buttonVariant="default"
          title="Convidar novo instrutor"
          description="Envie este link para a pessoa preencher o cadastro. Depois da aprovação, um administrador atribui o papel de Instrutor."
        />
      </div>

      {/* Filters */}
      <InstructorsFilter />

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-2xl font-semibold">{data.summary.total}</p>
              </div>
              <UserPlus className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ativos</p>
                <p className="text-2xl font-semibold text-green-600">
                  {data.summary.active}
                </p>
              </div>
              <Users className="h-8 w-8 text-green-600 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Com turmas</p>
                <p className="text-2xl font-semibold text-primary">
                  {data.summary.withClasses}
                </p>
              </div>
              <GraduationCap className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <InstructorsTable instructors={data.data} meta={meta} />
    </div>
  );
}
