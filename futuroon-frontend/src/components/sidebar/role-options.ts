import {
  BarChart3,
  BookOpen,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Monitor,
  Shield,
  UserCircle,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import type { NavigationItem } from ".";

const adminOptions: NavigationItem[] = [
  {
    name: "Painel de Impacto",
    href: "/painel/admin",
    icon: BarChart3,
    disabled: false,
  },
  {
    name: "Usuários",
    href: "/painel/admin/usuarios",
    icon: Shield,
    disabled: false,
  },
  {
    name: "Sessões",
    href: "/painel/admin/sessoes",
    icon: Monitor,
    disabled: false,
  },
];

const interessadosSubmenu = [
  {
    name: "Alunos",
    href: "/painel/coordenador/interessados/alunos",
    icon: UserCircle,
    disabled: false,
  },
];

const RHInteressadosSubmenu = [
  {
    name: "Voluntários",
    href: "/painel/admin/voluntarios",
    icon: UserPlus,
    disabled: false,
  },
];

const coordinatorOptions: NavigationItem[] = [
  {
    name: "Painel",
    icon: LayoutDashboard,
    href: "/painel/coordenador",
    disabled: false,
  },
  {
    name: "Turmas",
    href: "/painel/coordenador/turmas",
    icon: GraduationCap,
    disabled: false,
  },
  {
    name: "Alunos",
    href: "/painel/coordenador/aluno",
    icon: Users,
    disabled: false,
  },
  {
    name: "Instrutores",
    href: "/painel/coordenador/instrutores",
    icon: UserCog,
    disabled: false,
  },
  {
    name: "Ementas",
    href: "/painel/coordenador/ementas",
    icon: BookOpen,
    disabled: false,
  },
  {
    name: "Métricas",
    icon: BarChart3,
    href: "/painel/coordenador/metricas",
    disabled: false,
  },
  {
    name: "Relatórios",
    icon: FileText,
    href: "/painel/coordenador/relatorios",
    disabled: false,
  },
  {
    name: "Interessados",
    href: "/painel/coordenador/interessados",
    disabled: false,
    icon: Users,
    submenu: interessadosSubmenu,
  },
];

const instructorOptions: NavigationItem[] = [
  {
    name: "Painel",
    href: "/painel/instrutor",
    icon: BarChart3,
    disabled: false,
  },
  {
    name: "Minhas turmas",
    href: "/painel/instrutor/turmas",
    icon: GraduationCap,
    disabled: false,
  },
];

const RHOptions: NavigationItem[] = [
  {
    name: "Painel de Impacto",
    href: "/painel/admin",
    icon: BarChart3,
    disabled: false,
  },
  {
    name: "Interessados",
    icon: UserPlus,
    href: "/painel/admin/interessados",
    disabled: false,
    submenu: RHInteressadosSubmenu,
  },
];

const developerOptions: NavigationItem[] = [
  {
    name: "Runtime",
    href: "/painel/developer/system",
    icon: Monitor,
    disabled: false,
  },
  {
    name: "Health Check",
    href: "/painel/developer/health",
    icon: BarChart3,
    disabled: false,
  },
  {
    name: "Logs de Erro",
    href: "/painel/developer/errors",
    icon: FileText,
    disabled: false,
  },
  {
    name: "Alertas de Segurança",
    href: "/painel/developer/security-alerts",
    icon: Shield,
    disabled: false,
  },
  {
    name: "Criação de Admin",
    href: "/painel/developer/bootstrap-admin",
    icon: UserPlus,
    disabled: false,
  },
];

const roleOptionsMap = {
  ADMIN: adminOptions,
  COORDINATOR: coordinatorOptions,
  INSTRUTOR: instructorOptions,
  HUMAN_RESOURCES: RHOptions,
  DEVELOPER: developerOptions,
};

export const getOptionsByRole = (roles: UserRole[]) => {
  return roles.flatMap((role) => roleOptionsMap[role] || []);
};
