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

export function HrVolunteersFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "all");
  const [areaOfInterest, setAreaOfInterest] = useState(
    searchParams.get("areaOfInterest") ?? "",
  );

  const debouncedSearch = useDebounce(search, 500);
  const debouncedAreaOfInterest = useDebounce(areaOfInterest, 500);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    } else {
      params.delete("search");
    }

    if (debouncedAreaOfInterest) {
      params.set("areaOfInterest", debouncedAreaOfInterest);
    } else {
      params.delete("areaOfInterest");
    }

    params.set("page", "0");

    const currentSearch = searchParams.get("search") ?? "";
    const currentAreaOfInterest = searchParams.get("areaOfInterest") ?? "";

    if (
      debouncedSearch !== currentSearch ||
      debouncedAreaOfInterest !== currentAreaOfInterest
    ) {
      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    }
  }, [
    debouncedAreaOfInterest,
    debouncedSearch,
    pathname,
    router,
    searchParams,
  ]);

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
    setAreaOfInterest("");
    router.push(pathname);
  };

  const hasFilters = search !== "" || status !== "all" || areaOfInterest !== "";

  const activeFiltersCount = [
    search,
    status !== "all" ? "status" : "",
    areaOfInterest,
  ].filter(Boolean).length;

  return (
    <FiltersWrapper
      title="Filtros"
      description="Busque e filtre voluntários"
      activeFiltersCount={activeFiltersCount}
      onClear={hasFilters ? handleClearFilters : undefined}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={status} onValueChange={handleStatusChange}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="NOVO">Novo</SelectItem>
            <SelectItem value="CONTATADO">Contatado</SelectItem>
            <SelectItem value="ATIVO">Ativo</SelectItem>
          </SelectContent>
        </Select>

        <Input
          placeholder="Área de interesse"
          value={areaOfInterest}
          onChange={(event) => setAreaOfInterest(event.target.value)}
        />
      </div>
    </FiltersWrapper>
  );
}
