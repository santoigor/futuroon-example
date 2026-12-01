import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDeveloperHealth } from "@/data-access/developer";

function getHealthVariant(
  status: string,
): "success" | "warning" | "destructive" {
  if (status === "up" || status === "ok") return "success";
  if (status === "degraded") return "warning";

  return "destructive";
}

function toStatusLabel(value: unknown): string {
  if (typeof value === "string" && value.length > 0) {
    return value.toUpperCase();
  }

  return "UNKNOWN";
}

function getDependencyStatus(
  health: DeveloperHealthResponseDto,
  dependency: "database" | "redis" | "storage",
): string {
  const nestedStatus = health.info?.[dependency]?.status;

  if (typeof nestedStatus === "string" && nestedStatus.length > 0) {
    return nestedStatus;
  }

  const flatStatus = health[dependency]?.status;

  if (typeof flatStatus === "string" && flatStatus.length > 0) {
    return flatStatus;
  }

  return "unknown";
}

export default async function Page() {
  const healthResult = await getDeveloperHealth();

  if (!healthResult.success) {
    return (
      <div className="rounded bg-red-100 p-4 text-red-700">
        Erro ao carregar health check: {healthResult.message}
      </div>
    );
  }

  const health = healthResult.data;
  const databaseStatus = getDependencyStatus(health, "database");
  const redisStatus = getDependencyStatus(health, "redis");
  const storageStatus = getDependencyStatus(health, "storage");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Health Check</h1>
        <p className="mt-1 text-muted-foreground">
          Verificação de disponibilidade de banco, cache e storage.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Status Geral</CardTitle>
        </CardHeader>
        <CardContent>
          <Badge variant={getHealthVariant(health.status)}>
            {toStatusLabel(health.status)}
          </Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Database</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={getHealthVariant(databaseStatus)}>
              {toStatusLabel(databaseStatus)}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Redis</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={getHealthVariant(redisStatus)}>
              {toStatusLabel(redisStatus)}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Storage</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant={getHealthVariant(storageStatus)}>
              {toStatusLabel(storageStatus)}
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
