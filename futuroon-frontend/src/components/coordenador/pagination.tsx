"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "../ui/button";

interface PaginationProps {
  totalPages: number;
  currentPage: number; // Agora recebemos a página vinda do backend (base 0)
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
}

export function Pagination({
  totalPages,
  currentPage,
  totalItems,
  pageSize,
  itemLabel = "alunos",
}: PaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Função para mudar a URL
  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", newPage.toString());
    const targetUrl = `${pathname}?${params.toString()}`;
    router.prefetch(targetUrl);
    router.push(targetUrl);
  };

  // Cálculos para o texto informativo (Ex: Mostrando 1-10 de 18)
  const startItem = currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, totalItems);

  return (
    <div className="flex items-center justify-between p-4 border-t">
      <div className="text-sm text-muted-foreground">
        Mostrando <span className="font-medium">{startItem}</span> a{" "}
        <span className="font-medium">{endItem}</span> de{" "}
        <span className="font-medium">{totalItems}</span> {itemLabel}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Anterior
        </Button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i).map((pageIdx) => (
            <Button
              key={pageIdx}
              variant={currentPage === pageIdx ? "default" : "outline"}
              size="sm"
              onClick={() => handlePageChange(pageIdx)}
              className="min-w-10"
            >
              {pageIdx + 1} {/* Mostra 1, 2... para o usuário */}
            </Button>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
        >
          Próxima
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
