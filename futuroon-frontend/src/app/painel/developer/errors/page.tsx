import { Search } from "lucide-react";
import { ErrorsTable } from "@/components/developer/errors-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getDeveloperErrors } from "@/data-access/developer";

interface PageProps {
  searchParams: Promise<{
    limit?: string;
    offset?: string;
    statusCode?: string;
  }>;
}

function normalizeErrorsPayload(payload: unknown): {
  rows: DeveloperErrorLogItemDto[];
  total: number;
} {
  if (Array.isArray(payload)) {
    return {
      rows: payload as DeveloperErrorLogItemDto[],
      total: payload.length,
    };
  }

  const objectPayload =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : undefined;

  const rows = (
    Array.isArray(objectPayload?.data)
      ? objectPayload.data
      : Array.isArray(objectPayload?.errors)
        ? objectPayload.errors
        : Array.isArray(objectPayload?.items)
          ? objectPayload.items
          : []
  ) as DeveloperErrorLogItemDto[];

  const totalFromPayload =
    typeof objectPayload?.total === "number"
      ? objectPayload.total
      : typeof objectPayload?.count === "number"
        ? objectPayload.count
        : rows.length;

  return {
    rows,
    total: totalFromPayload,
  };
}

export default async function Page({ searchParams }: PageProps) {
  const { limit, offset, statusCode } = await searchParams;

  const parsedLimit = Number(limit);
  const parsedOffset = Number(offset);
  const parsedStatusCode = Number(statusCode);

  const params: DeveloperErrorsQueryParams = {
    limit: Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 20,
    offset:
      Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0,
    statusCode:
      Number.isFinite(parsedStatusCode) && parsedStatusCode > 0
        ? parsedStatusCode
        : undefined,
  };

  const errorsResult = await getDeveloperErrors(params);

  if (!errorsResult.success) {
    return (
      <div className="rounded bg-red-100 p-4 text-red-700">
        Erro ao carregar logs de erro: {errorsResult.message}
      </div>
    );
  }

  const errorsData = normalizeErrorsPayload(errorsResult.data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Logs de Erro</h1>
        <p className="mt-1 text-muted-foreground">
          Investigação de falhas recentes por código de status.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <Input
              name="limit"
              type="number"
              min={1}
              placeholder="limit"
              defaultValue={String(params.limit)}
            />
            <Input
              name="offset"
              type="number"
              min={0}
              placeholder="offset"
              defaultValue={String(params.offset)}
            />
            <Input
              name="statusCode"
              type="number"
              min={100}
              max={599}
              placeholder="statusCode"
              defaultValue={statusCode ?? ""}
            />
            <Button type="submit" className="w-full md:w-auto">
              <Search className="h-4 w-4" />
              Filtrar
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Total de registros: {errorsData.total}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ErrorsTable rows={errorsData.rows} />
        </CardContent>
      </Card>
    </div>
  );
}
