"use client";

import { ChevronDown, ChevronUp, Filter, XCircle } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FiltersWrapperProps {
  title?: string;
  description?: string;
  titleClassName?: string;
  activeFiltersCount?: number;
  onClear?: () => void;
  clearLabel?: string;
  defaultOpen?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  headerRightSlot?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function FiltersWrapper({
  title = "Filtros",
  description,
  titleClassName,
  activeFiltersCount = 0,
  onClear,
  clearLabel = "Limpar",
  defaultOpen = true,
  isOpen,
  onOpenChange,
  headerRightSlot,
  children,
  className,
  contentClassName,
}: FiltersWrapperProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const open = isOpen ?? internalOpen;
  const hasActiveFilters = activeFiltersCount > 0;

  const activeFiltersLabel = useMemo(() => {
    if (!hasActiveFilters) {
      return null;
    }

    return `(${activeFiltersCount} ativo${activeFiltersCount > 1 ? "s" : ""})`;
  }, [activeFiltersCount, hasActiveFilters]);

  const handleToggleOpen = () => {
    const nextOpen = !open;

    if (isOpen === undefined) {
      setInternalOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <div>
            <CardTitle className={cn("text-lg", titleClassName)}>
              {title}
            </CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {activeFiltersLabel && (
            <span className="text-xs text-muted-foreground">
              {activeFiltersLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {hasActiveFilters && onClear && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="h-8 px-2 lg:px-3 text-muted-foreground hover:text-primary"
            >
              {clearLabel}
              <XCircle className="ml-2 h-4 w-4" />
            </Button>
          )}

          {headerRightSlot}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleToggleOpen}
            title={open ? "Recolher filtros" : "Expandir filtros"}
            aria-label={open ? "Recolher filtros" : "Expandir filtros"}
          >
            {open ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>

      {open && (
        <CardContent className={cn(contentClassName)}>{children}</CardContent>
      )}
    </Card>
  );
}
