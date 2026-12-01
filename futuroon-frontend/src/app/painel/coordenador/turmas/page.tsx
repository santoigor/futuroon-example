import { Plus } from "lucide-react";
import Link from "next/link";
import { ClassesList } from "@/components/coordenador/classes-list";
import { Button } from "@/components/ui/button";
import { getClasses } from "@/data-access/class";

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { page } = await searchParams;
  const classesData = await getClasses({
    page,
    // orderBy: "createdAt",
    // order: "desc",
  });

  if (!classesData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar turmas: {classesData.message}
      </div>
    );
  }
  const { data } = classesData;

  const meta = {
    currentPage: data.page,
    totalPages: data.totalPages,
    totalItems: data.total,
    pageSize: data.pageSize,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Gestão de Turmas
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie todas as turmas cadastradas no sistema
          </p>
        </div>
        <Link href="/painel/coordenador/turmas/nova">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nova Turma
          </Button>
        </Link>
      </div>

      <ClassesList classes={data.data} meta={meta} />
    </div>
  );
}
