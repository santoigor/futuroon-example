import { redirect } from "next/navigation";
import { getUserRoles } from "@/data-access/session";
import { getMostRelevantRole } from "@/lib/helpers/get-most-relevant-role";

const ROLE_PANEL_ROUTES: Partial<Record<UserRole, string>> = {
  DEVELOPER: "/painel/developer/system",
  COORDINATOR: "/painel/coordenador",
  ADMIN: "/painel/admin",
  HUMAN_RESOURCES: "/painel/admin",
  INSTRUTOR: "/painel/instrutor",
};

interface PageProps {
  searchParams: Promise<{
    courseId?: string;
    startDate?: string;
    endDate?: string;
  }>;
}

export default async function Page({
  searchParams: incomingSearchParams,
}: PageProps) {
  const roles = (await getUserRoles()) as unknown as UserRole[];
  const params = await incomingSearchParams;
  const mainRole = getMostRelevantRole(roles);

  const queryParams = new URLSearchParams();

  if (params.courseId) queryParams.set("courseId", params.courseId);
  if (params.startDate) queryParams.set("startDate", params.startDate);
  if (params.endDate) queryParams.set("endDate", params.endDate);

  const redirectTo = (path: string) => {
    const queryString = queryParams.toString();

    return redirect(queryString ? `${path}?${queryString}` : path);
  };

  const targetPath = mainRole ? ROLE_PANEL_ROUTES[mainRole] : null;

  if (!targetPath) {
    return redirect("/login");
  }

  return targetPath.startsWith("/painel/admin")
    ? redirectTo(targetPath)
    : redirect(targetPath);
}
