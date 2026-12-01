import { AdminPanelClient } from "@/components/panel/admin-panel-client";
import { getAdminDashboard, getAdminDemographics } from "@/data-access/admin";
import { getCoursesLookup } from "@/data-access/course";

interface AdminPanelProps {
  searchParams?: SearchParams;
}

export default async function AdminPanel({ searchParams }: AdminPanelProps) {
  const [dashboardResult, demographicsResult, coursesResult] =
    await Promise.all([
      getAdminDashboard({
        courseId: searchParams?.courseId,
        startDate: searchParams?.startDate,
        endDate: searchParams?.endDate,
      }),
      getAdminDemographics({
        courseId: searchParams?.courseId,
        startDate: searchParams?.startDate,
        endDate: searchParams?.endDate,
      }),
      getCoursesLookup(),
    ]);

  if (
    !dashboardResult.success ||
    !demographicsResult.success ||
    !coursesResult.success
  ) {
    return (
      <div className="p-4 bg-red-100 text-red-700 rounded">
        Erro ao carregar dashboard:{" "}
        {dashboardResult.message ||
          demographicsResult.message ||
          coursesResult.message}
      </div>
    );
  }

  return (
    <AdminPanelClient
      dashboard={dashboardResult.data}
      demographics={
        demographicsResult.success
          ? demographicsResult.data
          : {
              neighborhoods: [],
              genders: [],
              ethnicities: [],
            }
      }
      courses={coursesResult.success ? coursesResult.data : []}
      initialFilters={{
        courseId: searchParams?.courseId ?? "",
        startDate: searchParams?.startDate ?? "",
        endDate: searchParams?.endDate ?? "",
      }}
    />
  );
}
