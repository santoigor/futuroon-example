import { QuickActions } from "../coordenador/quick-actions";
import { RecentClassesCard } from "../coordenador/recent-classes-card";

export default function CoordinatorPanel() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          Painel do Coordenador
        </h1>
        <p className="text-muted-foreground mt-1">
          Visão geral das atividades acadêmicas
        </p>
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Recent Turmas */}
      <RecentClassesCard />
    </div>
  );
}
