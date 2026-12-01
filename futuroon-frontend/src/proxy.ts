import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "session_token";
const MUST_CHANGE_PASS_COOKIE_NAME = "must_change_password";
const USER_ROLES_COOKIE_NAME = "user_roles";

const LOGIN_URL = "/login";
const SIGNUP_URL = "/cadastro";
const STUDENT_PUBLIC_SIGNUP_URL = "/cadastro/aluno";
const VOLUNTEER_PUBLIC_SIGNUP_URL = "/cadastro/voluntario";
const VOLUNTEER_PUBLIC_SIGNUP_SUCCESS_URL = "/cadastro/voluntario/sucesso";
const RESET_PASSWORD_PATH = "/painel/reset-senha";
const DEFAULT_AUTH_URL = "/painel";
const DEFAULT_DEVELOPER_URL = "/painel/developer/system";
const PUBLIC_ROUTES = [
  LOGIN_URL,
  SIGNUP_URL,
  STUDENT_PUBLIC_SIGNUP_URL,
  VOLUNTEER_PUBLIC_SIGNUP_URL,
  VOLUNTEER_PUBLIC_SIGNUP_SUCCESS_URL,
];

const ROUTE_PERMISSIONS: Record<string, string[]> = {
  "/painel/developer": ["DEVELOPER"],
  "/painel/admin/voluntarios": ["HUMAN_RESOURCES"],
  "/painel/admin/sessoes": ["ADMIN"],
  "/painel/admin": ["ADMIN"],
  "/painel/coordenador": ["COORDINATOR"],
};

function getUserRoles(request: NextRequest): string[] {
  const userRolesCookie = request.cookies.get(USER_ROLES_COOKIE_NAME)?.value;

  if (!userRolesCookie) {
    return [];
  }

  try {
    return JSON.parse(decodeURIComponent(userRolesCookie));
  } catch {
    return [];
  }
}

function getDefaultAuthenticatedUrl(roles: string[]): string {
  if (roles.includes("ADMIN")) {
    return DEFAULT_AUTH_URL;
  }

  if (roles.includes("DEVELOPER")) {
    return DEFAULT_DEVELOPER_URL;
  }

  return DEFAULT_AUTH_URL;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = !!sessionToken;
  const roles = isAuthenticated ? getUserRoles(request) : [];

  if (pathname === "/") {
    const target = isAuthenticated
      ? getDefaultAuthenticatedUrl(roles)
      : LOGIN_URL;
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (!isAuthenticated && !PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.redirect(new URL(LOGIN_URL, request.url));
  }

  if (isAuthenticated) {
    if (PUBLIC_ROUTES.includes(pathname)) {
      return NextResponse.redirect(
        new URL(getDefaultAuthenticatedUrl(roles), request.url),
      );
    }

    const mustChangePassword = request.cookies.get(
      MUST_CHANGE_PASS_COOKIE_NAME,
    )?.value;

    const isCoordenador = roles.includes("COORDINATOR");

    if (mustChangePassword === "true" && pathname !== RESET_PASSWORD_PATH) {
      return NextResponse.redirect(new URL(RESET_PASSWORD_PATH, request.url));
    }

    const requiredRoleEntry = Object.entries(ROUTE_PERMISSIONS).find(
      ([prefix]) => pathname.startsWith(prefix),
    );

    if (requiredRoleEntry) {
      const [, allowedRoles] = requiredRoleEntry;

      const hasPermission = roles.some((role) => allowedRoles.includes(role));

      if (!hasPermission) {
        const fallbackUrl = isCoordenador ? "/painel" : LOGIN_URL;

        return NextResponse.redirect(new URL(fallbackUrl, request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
