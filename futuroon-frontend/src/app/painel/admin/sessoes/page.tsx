import { SessionsTable } from "@/components/admin/sessoes";
import { getAuthSessions } from "@/data-access/auth-session";

export default async function Page() {
  const sessionsData = await getAuthSessions();

  if (!sessionsData.success) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar sessões: {sessionsData.message}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Sessões</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie as sessões ativas dos usuários da plataforma
        </p>
      </div>

      <SessionsTable sessions={sessionsData.data} />
    </div>
  );
}
