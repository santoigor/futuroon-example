import { Plus } from "lucide-react";
import Link from "next/link";
import { HrVolunteersFilter } from "@/components/admin/voluntarios/hr-volunteers-filter";
import { HrVolunteersTable } from "@/components/admin/voluntarios/hr-volunteers-table";
import { Button } from "@/components/ui/button";
import { getVolunteers } from "@/data-access/volunteer";

type VolunteersPageSearchParams = {
  page?: string;
  pageSize?: string;
  search?: string;
  status?: VolunteerListStatus;
  areaOfInterest?: string;
};

interface PageProps {
  searchParams: Promise<VolunteersPageSearchParams>;
}

export default async function Page({ searchParams }: PageProps) {
  const { page, pageSize, search, status, areaOfInterest } = await searchParams;

  const currentPage = Number(page) || 0;
  const currentPageSize = Number(pageSize) || 10;

  const volunteersData = await getVolunteers({
    page: currentPage,
    pageSize: currentPageSize,
    search,
    status,
    areaOfInterest,
  });

  if (!volunteersData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar voluntários: {volunteersData.message}
      </div>
    );
  }

  const volunteersResponse = volunteersData.data;

  const meta = {
    currentPage: volunteersResponse.page,
    totalPages: Math.max(
      1,
      Math.ceil(volunteersResponse.total / volunteersResponse.pageSize),
    ),
    totalItems: volunteersResponse.total,
    pageSize: volunteersResponse.pageSize,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Voluntários
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os voluntários cadastrados no sistema
          </p>
        </div>
        <Link href="/painel/admin/voluntarios/novo">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Voluntário
          </Button>
        </Link>
      </div>

      <HrVolunteersFilter />

      <HrVolunteersTable volunteers={volunteersResponse.data} meta={meta} />
    </div>
  );
}
