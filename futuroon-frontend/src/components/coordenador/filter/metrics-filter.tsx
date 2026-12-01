"use client";

import { CalendarRange, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { FiltersWrapper } from "@/components/filters/filters-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MetricsFilterProps {
  courses: Course[];
  initialFilters: {
    courseId: string;
    startDate: string;
    endDate: string;
  };
}

export function MetricsFilter({ courses, initialFilters }: MetricsFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const startDateRef = useRef<HTMLInputElement | null>(null);
  const endDateRef = useRef<HTMLInputElement | null>(null);
  const courseIdRef = useRef(initialFilters.courseId);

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
  const selectedCourse = courses.find(
    (course) => String(course.id) === courseId,
  );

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

    const targetUrl =
      params.size > 0 ? `${pathname}?${params.toString()}` : pathname;

    router.prefetch(targetUrl);
    router.push(targetUrl);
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

    router.prefetch(pathname);
    router.push(pathname);
  };

  return (
    <FiltersWrapper
      title="Filtros de Métricas"
      titleClassName="text-base"
      activeFiltersCount={activeFiltersCount}
      contentClassName="space-y-4"
    >
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {selectedCourse && (
            <Badge variant="secondary">Módulo: {selectedCourse.name}</Badge>
          )}
          {startDate && <Badge variant="outline">De: {startDate}</Badge>}
          {endDate && <Badge variant="outline">Até: {endDate}</Badge>}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="metrics-course">Módulo</Label>
          <Select
            defaultValue={initialFilters.courseId || "all"}
            value={courseId || "all"}
            onValueChange={(value) => {
              courseIdRef.current = value === "all" ? "" : value;
            }}
          >
            <SelectTrigger id="metrics-course">
              <SelectValue placeholder="Todos os módulos" />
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

        <div className="space-y-2">
          <Label htmlFor="metrics-start-date">Data Inicial</Label>
          <Input
            id="metrics-start-date"
            type="date"
            ref={startDateRef}
            defaultValue={initialFilters.startDate}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="metrics-end-date">Data Final</Label>
          <Input
            id="metrics-end-date"
            type="date"
            ref={endDateRef}
            defaultValue={initialFilters.endDate}
          />
        </div>

        <div className="space-y-2">
          <Label className="opacity-0">Ações</Label>
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleApplyFilters}
              className="flex-1"
            >
              <CalendarRange className="h-4 w-4 mr-2" />
              Aplicar
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleClearFilters}
                aria-label="Limpar filtros"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </FiltersWrapper>
  );
}
