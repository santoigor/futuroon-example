import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDeveloperSecurityAlerts } from "@/data-access/developer";

interface PageProps {
  searchParams: Promise<{
    limit?: string;
    offset?: string;
    statusCode?: string;
    type?: string;
  }>;
}

function formatTimestamp(value: string): string {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Data inválida";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(parsedDate);
}

function getTypeBadgeVariant(
  type: string,
): "destructive" | "warning" | "outline" {
  if (type === "RATE_LIMIT" || type === "BRUTE_FORCE") {
    return "warning";
  }

  if (type === "SQL_INJECTION" || type === "XSS") {
    return "destructive";
  }

  return "outline";
}

function normalizeAlertsPayload(payload: unknown): {
  rows: DeveloperSecurityAlertItemDto[];
  total: number;
} {
  if (Array.isArray(payload)) {
    return {
      rows: payload as DeveloperSecurityAlertItemDto[],
      total: payload.length,
    };
  }

  const objectPayload =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : undefined;

  const rows = (
    Array.isArray(objectPayload?.alerts)
      ? objectPayload.alerts
      : Array.isArray(objectPayload?.data)
        ? objectPayload.data
        : Array.isArray(objectPayload?.items)
          ? objectPayload.items
          : []
  ) as DeveloperSecurityAlertItemDto[];

  const totalFromPayload =
    typeof objectPayload?.count === "number"
      ? objectPayload.count
      : typeof objectPayload?.total === "number"
        ? objectPayload.total
        : rows.length;

  return {
    rows,
    total: totalFromPayload,
  };
}

export default async function Page({ searchParams }: PageProps) {
  const { limit, offset, statusCode, type } = await searchParams;

  const parsedLimit = Number(limit);
  const parsedOffset = Number(offset);
  const parsedStatusCode = Number(statusCode);

  const params: DeveloperSecurityAlertsQueryParams = {
    limit: Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 20,
    offset:
      Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0,
    statusCode:
      Number.isFinite(parsedStatusCode) && parsedStatusCode > 0
        ? parsedStatusCode
        : undefined,
    type: type || undefined,
  };

  const alertsResult = await getDeveloperSecurityAlerts(params);

  if (!alertsResult.success) {
    return (
      <div className="rounded bg-red-100 p-4 text-red-700">
        Erro ao carregar alertas de segurança: {alertsResult.message}
      </div>
    );
  }

  const alertsData = normalizeAlertsPayload(alertsResult.data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          Alertas de Segurança
        </h1>
        <p className="mt-1 text-muted-foreground">
          Monitoramento de tentativas de abuso e eventos suspeitos.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 gap-3 md:grid-cols-5">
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
            <Input
              name="type"
              placeholder="RATE_LIMIT"
              defaultValue={type ?? ""}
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
          <CardTitle>Total de alertas: {alertsData.total}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead>IP</TableHead>
                <TableHead>Tentativas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alertsData.rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    Nenhum alerta encontrado para os filtros informados.
                  </TableCell>
                </TableRow>
              ) : (
                alertsData.rows.map((alert, index) => (
                  <TableRow key={`${alert.ip}-${alert.timestamp}-${index}`}>
                    <TableCell>
                      <Badge variant={getTypeBadgeVariant(alert.type)}>
                        {alert.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {alert.ip}
                    </TableCell>
                    <TableCell>{alert.attempts}</TableCell>
                    <TableCell>{alert.statusCode ?? "-"}</TableCell>
                    <TableCell>{formatTimestamp(alert.timestamp)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
