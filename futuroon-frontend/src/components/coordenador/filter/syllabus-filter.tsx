"use client";

import { Search, XCircle } from "lucide-react"; // Ícone de limpar
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";

interface SyllabusFilterProps {
  courses: Course[];
}

export function SyllabusFilter({ courses }: SyllabusFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [title, setTitle] = useState(searchParams.get("title") || "");
  const [courseId, setCourseId] = useState(
    searchParams.get("courseId") || "all",
  );

  const debouncedTitle = useDebounce(title, 500);

  // biome-ignore lint/correctness/useExhaustiveDependencies: search params are intentionally synced here
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (debouncedTitle) {
      params.set("title", debouncedTitle);
    } else {
      params.delete("title");
    }

    const currentTitle = searchParams.get("title") || "";
    if (debouncedTitle !== currentTitle) {
      params.set("page", "0");
      router.push(`${pathname}?${params.toString()}`);
    }
  }, [debouncedTitle, router, pathname, searchParams.get]); // REMOVIDO: searchParams daqui

  const handleCourseChange = (value: string) => {
    setCourseId(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value !== "all") {
      params.set("courseId", value);
    } else {
      params.delete("courseId");
    }
    params.set("page", "0");

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setTitle("");
    setCourseId("all");

    router.push(pathname);
  };

  const hasFilters = title !== "" || courseId !== "all";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="text-lg">Filtros</CardTitle>
          <CardDescription>Busque e filtre ementas</CardDescription>
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="h-8 px-2 lg:px-3 text-muted-foreground hover:text-primary"
          >
            Limpar
            <XCircle className="ml-2 h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select
            value={courseId}
            onValueChange={handleCourseChange}
            defaultValue={searchParams.get("courseId") ?? "all"}
          >
            <SelectTrigger>
              <SelectValue placeholder="Módulo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os módulos</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={String(course.id)}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
