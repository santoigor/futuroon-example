"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LogOut,
  type LucideIcon,
  Menu,
  Monitor,
  Shield,
  Users as UsersIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { logout } from "@/data-access/auth";
import { ROLE_LABELS } from "@/lib/constants/role-labels";
import { cn } from "@/lib/utils";
import { getOptionsByRole } from "./role-options";

export interface NavigationItem {
  name: string;
  href: string;
  icon: LucideIcon;
  disabled: boolean;
  submenu?: { name: string; href: string; icon: LucideIcon }[];
}

export interface SidebarProps {
  user: {
    name: string;
    email: string;
  } | null;
  roles: UserRole[];
}

export function Sidebar({ user, roles }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState<string[]>([]);
  const [isMobileView, setIsMobileView] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(
    roles && roles.length > 0 ? roles[0] : null,
  );

  useEffect(() => {
    if (!roles || roles.length === 0) return;
    const stored =
      typeof window !== "undefined" && localStorage.getItem("selectedRole");
    // Define priority order from highest to lowest
    const ROLE_PRIORITY: UserRole[] = [
      "ADMIN",
      "HUMAN_RESOURCES",
      "COORDINATOR",
      "INSTRUTOR",
      "DEVELOPER",
    ];

    if (stored && roles.some((r) => r === (stored as UserRole))) {
      setSelectedRole(stored as UserRole);
      return;
    }

    // pick highest priority role the user has
    const highest = ROLE_PRIORITY.find((p) => roles.includes(p));
    if (highest) {
      setSelectedRole(highest);
    } else {
      setSelectedRole((prev) => prev || roles[0]);
    }
  }, [roles]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1024px)");
    const onChange = () => setIsMobileView(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const navigation = useMemo(() => {
    if (!selectedRole) return [] as NavigationItem[];
    return getOptionsByRole([selectedRole]);
  }, [selectedRole]);

  const activeSubmenus = useMemo(() => {
    return navigation
      .filter((item) =>
        item.submenu?.some((sub) => pathname.startsWith(sub.href)),
      )
      .map((item) => item.name);
  }, [pathname, navigation]);

  const sectionIndexHrefs = useMemo(() => {
    return new Set(
      navigation
        .filter((item) =>
          navigation.some(
            (other) =>
              other.href !== item.href &&
              other.href.startsWith(`${item.href}/`),
          ),
        )
        .map((item) => item.href),
    );
  }, [navigation]);

  const isItemActive = (href: string) => {
    if (sectionIndexHrefs.has(href)) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const toggleSubmenu = (name: string) => {
    setOpenSubmenus((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name],
    );
  };

  const isSubmenuOpen = (name: string) => {
    return openSubmenus.includes(name) || activeSubmenus.includes(name);
  };

  const shouldPrefetchLink = (href: string) => {
    return !href.includes("/painel/coordenador/relatorios");
  };

  const getPanelRouteForRole = (role: UserRole) => {
    switch (role) {
      case "DEVELOPER":
        return "/painel/developer/system";
      case "COORDINATOR":
        return "/painel/coordenador";
      case "ADMIN":
      case "HUMAN_RESOURCES":
        return "/painel/admin";
      case "INSTRUTOR":
        return "/painel/instrutor";
      default:
        return "/painel";
    }
  };

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("currentUser");
    localStorage.removeItem("selectedRole");
    router.push("/login");
  };

  const handleRoleSelect = (role: UserRole) => {
    // Always close popover, even when the same role is selected.
    setIsRoleMenuOpen(false);

    if (role === selectedRole) {
      return;
    }

    setSelectedRole(role);
    try {
      localStorage.setItem("selectedRole", role);
    } catch {}
    router.push(getPanelRouteForRole(role));
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-card">
      <div
        className={cn(
          "p-6 border-b transition-all flex items-center justify-between",
          isCollapsed && "lg:p-4",
        )}
      >
        <div className="flex items-center gap-2">
          <Image
            src={isCollapsed ? "/favicon.ico" : "/futuroon-logo.svg"}
            alt="Futuroon"
            width={isCollapsed ? 32 : 132}
            height={isCollapsed ? 32 : 36}
            className={cn("h-auto shrink-0", isCollapsed ? "w-8" : "w-32")}
            style={{ height: "auto" }}
            priority
          />
        </div>
      </div>

      {/* User Info + Role Switcher */}
      {user && (
        <div
          className={cn("p-4 border-b transition-all", isCollapsed && "lg:p-2")}
        >
          <div className="flex items-start gap-3">
            {/** Role switcher: use Popover on desktop, inline menu on mobile */}
            {isMobileView ? (
              <div className="w-full">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={isRoleMenuOpen}
                  onClick={() => setIsRoleMenuOpen((v) => !v)}
                  className={cn(
                    "flex items-center gap-3 w-full text-left",
                    isCollapsed ? "justify-center" : "justify-start",
                  )}
                >
                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-foreground">
                        {user?.name}
                      </p>

                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-muted-foreground truncate">
                          {user?.email}
                        </p>
                      </div>

                      <Badge
                        variant="outline"
                        className="mt-2 inline-flex items-center gap-1 px-2 py-0.5"
                      >
                        {selectedRole
                          ? ROLE_LABELS[selectedRole] || selectedRole
                          : "—"}
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 text-muted-foreground transition-transform",
                            isRoleMenuOpen && "rotate-180",
                          )}
                        />
                      </Badge>
                    </div>
                  )}
                </button>

                {isRoleMenuOpen && (
                  <div className="w-full mt-2 p-3 bg-popover border rounded shadow-md space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Trocar papel
                    </p>
                    <div className="space-y-1">
                      {roles.map((r) => {
                        const isCurrent = r === selectedRole;
                        const label = ROLE_LABELS[r] || r;
                        const Icon =
                          r === "ADMIN"
                            ? Shield
                            : r === "HUMAN_RESOURCES"
                              ? UsersIcon
                              : r === "COORDINATOR"
                                ? UsersIcon
                                : r === "INSTRUTOR"
                                  ? GraduationCap
                                  : Monitor;

                        return (
                          <button
                            type="button"
                            key={r}
                            onClick={() => handleRoleSelect(r)}
                            className={cn(
                              "w-full flex items-center gap-2 px-2 py-1 rounded transition-colors hover:bg-accent/10",
                              isCurrent ? "bg-accent/10" : "",
                            )}
                            aria-pressed={isCurrent}
                          >
                            <Icon className="h-4 w-4 text-foreground" />
                            <span className="flex-1 text-sm text-left">
                              {label}
                            </span>
                            {isCurrent && <Badge variant="accent">Ativo</Badge>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Popover open={isRoleMenuOpen} onOpenChange={setIsRoleMenuOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={isRoleMenuOpen}
                    className={cn(
                      "flex items-center gap-3 w-full text-left",
                      isCollapsed ? "justify-center" : "justify-start",
                    )}
                  >
                    {!isCollapsed && (
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate text-foreground">
                          {user?.name}
                        </p>

                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-muted-foreground truncate">
                            {user?.email}
                          </p>
                        </div>

                        <Badge
                          variant="outline"
                          className="mt-2 inline-flex items-center gap-1 px-2 py-0.5"
                        >
                          {selectedRole
                            ? ROLE_LABELS[selectedRole] || selectedRole
                            : "—"}
                          <ChevronDown
                            className={cn(
                              "h-3 w-3 text-muted-foreground transition-transform",
                              isRoleMenuOpen && "rotate-180",
                            )}
                          />
                        </Badge>
                      </div>
                    )}
                  </button>
                </PopoverTrigger>

                <PopoverContent
                  align="start"
                  sideOffset={8}
                  collisionPadding={12}
                  className="w-72 p-3 shadow-xl shadow-black/10"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Trocar papel
                    </p>
                    <div className="space-y-1">
                      {roles.map((r) => {
                        const isCurrent = r === selectedRole;
                        const label = ROLE_LABELS[r] || r;
                        const Icon =
                          r === "ADMIN"
                            ? Shield
                            : r === "HUMAN_RESOURCES"
                              ? UsersIcon
                              : r === "COORDINATOR"
                                ? UsersIcon
                                : r === "INSTRUTOR"
                                  ? GraduationCap
                                  : Monitor;

                        return (
                          <button
                            type="button"
                            key={r}
                            onClick={() => handleRoleSelect(r)}
                            className={cn(
                              "w-full flex items-center gap-2 px-2 py-1 rounded transition-colors hover:bg-accent/10",
                              isCurrent ? "bg-accent/10" : "",
                            )}
                            aria-pressed={isCurrent}
                          >
                            <Icon className="h-4 w-4 text-foreground" />
                            <span className="flex-1 text-sm text-left">
                              {label}
                            </span>
                            {isCurrent && <Badge variant="accent">Ativo</Badge>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className={cn("flex-1", isCollapsed ? "lg:p-2" : "p-4")}>
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = isItemActive(item.href);
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isOpen = isSubmenuOpen(item.name);

            return (
              <div key={item.name}>
                {hasSubmenu ? (
                  <Button
                    disabled={item.disabled}
                    variant="ghost"
                    className={cn(
                      "w-full transition-all",
                      isActive ? "bg-accent" : "",
                      isCollapsed
                        ? "lg:justify-center lg:px-2"
                        : "justify-start",
                    )}
                    onClick={() => toggleSubmenu(item.name)}
                    title={isCollapsed ? item.name : undefined}
                  >
                    <item.icon
                      className={cn("h-4 w-4", !isCollapsed && "mr-2")}
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </>
                    )}
                  </Button>
                ) : (
                  <Link
                    onClick={() => setMobileOpen(false)}
                    href={item.disabled ? "#" : item.href}
                    prefetch={!item.disabled && shouldPrefetchLink(item.href)}
                    className={
                      item.disabled ? "pointer-events-none opacity-50" : ""
                    }
                  >
                    <Button
                      variant="ghost"
                      className={cn(
                        "w-full transition-all",
                        isActive ? "bg-accent text-black" : "text-black",
                        isCollapsed
                          ? "lg:justify-center lg:px-2"
                          : "justify-start",
                      )}
                      title={isCollapsed ? item.name : undefined}
                      disabled={item.disabled}
                    >
                      <item.icon
                        className={cn("h-4 w-4", !isCollapsed && "mr-2")}
                      />
                      {!isCollapsed && <span>{item.name}</span>}
                    </Button>
                  </Link>
                )}

                {/* Renderização do Submenu */}
                {hasSubmenu && isOpen && !isCollapsed && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.submenu?.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        prefetch={shouldPrefetchLink(sub.href)}
                        onClick={() => setMobileOpen(false)}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className={cn(
                            "w-full justify-start h-8",
                            pathname === sub.href
                              ? "bg-accent/50 text-accent-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          <sub.icon className="mr-2 h-3 w-3" />
                          <span className="text-xs">{sub.name}</span>
                        </Button>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator />

      {/* Logout e Collapse Toggle */}
      <div className={cn("p-2", isCollapsed && "lg:p-2")}>
        <Button
          variant="ghost"
          className={cn(
            "w-full text-destructive hover:text-destructive hover:bg-destructive/10",
            isCollapsed ? "lg:justify-center lg:px-2" : "justify-start",
          )}
          onClick={handleLogout}
        >
          <LogOut className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
          {!isCollapsed && <span>Sair</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </Button>
          <h1 className="text-lg font-bold">Futuroon</h1>
        </div>
      </header>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
          {sidebarContent}
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar com largura dinâmica */}
      <aside
        className={cn(
          "hidden lg:block h-screen bg-card border-r sticky top-0 shrink-0 transition-all duration-300",
          isCollapsed ? "w-20" : "w-64",
        )}
      >
        <div className="relative h-full overflow-visible">
          {sidebarContent}
          {/* Botão de Collapse flutuante - Apenas Desktop */}
          <Button
            variant="outline"
            size="icon"
            className="hidden lg:flex absolute top-4 -right-4 h-9 w-9 rounded-full border shadow-sm bg-background z-10"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </aside>
    </>
  );
}
