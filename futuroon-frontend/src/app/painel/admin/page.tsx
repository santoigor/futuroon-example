import AdminPanel from "@/components/panel/admin-panel";

interface PageProps {
  searchParams: Promise<{
    courseId?: string;
    startDate?: string;
    endDate?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  return <AdminPanel searchParams={await searchParams} />;
}
