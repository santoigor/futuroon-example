"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FiltersWrapper } from "@/components/filters/filters-wrapper";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { statusLabels } from "@/lib/helpers/status";

const studentStatusOptions: StudentStatus[] = [
  "INTERESSADO",
  "MATRICULADO",
  "FORMADO",
  "NAO_MATRICULADO",
  "EVADIDO",
];

interface StudentsFilterProps {
  description?: string;
  showStatusFilter?: boolean;
}

export function StudentsFilter({
  description = "Busque alunos por nome ou CPF",
  showStatusFilter = false,
}: StudentsFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");

  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    const currentSearch = searchParams.get("search") ?? "";

    if (debouncedSearch === currentSearch) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    } else {
      params.delete("search");
    }

    params.set("page", "0");

    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  }, [debouncedSearch, pathname, router, searchParams]);

  const handleStatusChange = (value: string) => {
    setStatus(value);

    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") {
      params.delete("status");
    } else {
      params.set("status", value);
    }

    params.set("page", "0");

    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname);
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatus("all");
    router.push(pathname);
  };

  const hasFilters = search !== "" || status !== "all";

  const activeFiltersCount = [search, status !== "all" ? status : ""].filter(
    Boolean,
  ).length;

  return (
    <FiltersWrapper
      title="Filtros"
      description={description}
      activeFiltersCount={activeFiltersCount}
      onClear={hasFilters ? handleClearFilters : undefined}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou CPF..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        {showStatusFilter && (
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              {studentStatusOptions.map((studentStatus) => (
                <SelectItem key={studentStatus} value={studentStatus}>
                  {statusLabels[studentStatus]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </FiltersWrapper>
  );
}
