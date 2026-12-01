import { Cpu, Globe, Server, Timer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDeveloperSystem } from "@/data-access/developer";

export default async function Page() {
  const systemData = await getDeveloperSystem();

  if (!systemData.success) {
    return (
      <div className="rounded bg-red-100 p-4 text-red-700">
        Erro ao carregar informações de runtime: {systemData.message}
      </div>
    );
  }

  const info = systemData.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Runtime</h1>
        <p className="mt-1 text-muted-foreground">
          Diagnóstico rápido do ambiente de execução da aplicação.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Versão</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-2xl font-semibold">{info.version}</p>
            <Server className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Ambiente</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-2xl font-semibold capitalize">
              {info.environment}
            </p>
            <Globe className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-2xl font-semibold">{info.uptime}</p>
            <Timer className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Node</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-lg">{info.nodeVersion}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Plataforma</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-lg font-medium">{info.platform}</p>
            <Cpu className="h-5 w-5 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
