import { Sidebar } from "@/components/sidebar";
import { getUser, getUserRoles } from "@/data-access/session";

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const roles = (await getUserRoles()) as unknown as UserRole[];

  const user = (await getUser()) as unknown as User;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar roles={roles} user={user} />
      <main className="flex-1 p-4 pt-20 lg:pt-6 lg:p-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
