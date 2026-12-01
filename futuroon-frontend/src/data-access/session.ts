"use server";

import { cookies } from "next/headers";

const SESSION_COOKIE_NAME = "session_token";
const REFRESH_TOKEN_COOKIE_NAME = "refresh_token";
const USER_ROLES_COOKIE_NAME = "user_roles";
const USER_COOKIE_NAME = "user";
const MUST_CHANGE_PASS_COOKIE_NAME = "must_change_password";
const SELECTED_ROLE_COOKIE_NAME = "selected_role";

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 dias
  });
}

export async function setRefreshTokenCookie(token: string) {
  const cookieStore = await cookies();

  cookieStore.set(REFRESH_TOKEN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function getRefreshToken() {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE_NAME)?.value;
}

export async function setUserRolesCookie(roles: string[]) {
  try {
    const cookieStore = await cookies();

    if (!roles || roles.length === 0) return;

    cookieStore.set(USER_ROLES_COOKIE_NAME, JSON.stringify(roles), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { success: true };
  } catch (error) {
    console.error(
      "Falha ao definir cookie de roles. Certifique-se de que esta função é chamada em uma Server Action ou Route Handler:",
      error,
    );
    return { success: false };
  }
}

export async function setUserCookie(user: { name: string; email: string }) {
  try {
    const cookieStore = await cookies();

    cookieStore.set(USER_COOKIE_NAME, JSON.stringify(user), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { success: true };
  } catch (error) {
    console.error(
      "Falha ao definir cookie de roles. Certifique-se de que esta função é chamada em uma Server Action ou Route Handler:",
      error,
    );
    return { success: false };
  }
}

export async function setResetPasswordCookie(mustChangePassword: boolean) {
  try {
    const cookieStore = await cookies();

    if (!mustChangePassword) return;

    cookieStore.set(
      MUST_CHANGE_PASS_COOKIE_NAME,
      JSON.stringify(mustChangePassword),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      },
    );

    return { success: true };
  } catch (error) {
    console.error(
      "Falha ao definir cookie de roles. Certifique-se de que esta função é chamada em uma Server Action ou Route Handler:",
      error,
    );
    return { success: false };
  }
}

export async function getUserRoles(): Promise<string[]> {
  const cookieStore = await cookies();
  const rolesCookie = cookieStore.get(USER_ROLES_COOKIE_NAME);

  if (!rolesCookie?.value) {
    return [];
  }

  const roles = JSON.parse(rolesCookie.value);
  return Array.isArray(roles) ? roles : [];
}

export async function getUser(): Promise<{
  name: string;
  email: string;
} | null> {
  const cookieStore = await cookies();
  const userCookie = cookieStore.get(USER_COOKIE_NAME);

  if (!userCookie?.value) {
    return null;
  }

  const user = JSON.parse(userCookie.value);

  return user;
}

export async function userMustaChangePass(): Promise<string[]> {
  const cookieStore = await cookies();
  const passCookie = cookieStore.get(MUST_CHANGE_PASS_COOKIE_NAME);

  if (!passCookie?.value) {
    return [];
  }

  const mustChange = JSON.parse(passCookie.value);
  return mustChange;
}

export async function deleteSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete({ name: SESSION_COOKIE_NAME, path: "/" });
  cookieStore.delete({ name: REFRESH_TOKEN_COOKIE_NAME, path: "/" });
  cookieStore.delete({ name: USER_ROLES_COOKIE_NAME, path: "/" });
  cookieStore.delete({ name: USER_COOKIE_NAME, path: "/" });
  cookieStore.delete({ name: MUST_CHANGE_PASS_COOKIE_NAME, path: "/" });
  cookieStore.delete({ name: SELECTED_ROLE_COOKIE_NAME, path: "/" });
}

export async function deleteCookie(name: string) {
  const cookieStore = await cookies();

  cookieStore.delete({ name: name, path: "/" });
}
