import { BootstrapAdminForm } from "@/components/developer/bootstrap-admin-form";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          Criação de Admin
        </h1>
        <p className="mt-1 text-muted-foreground">
          Criação inicial de administrador quando a base estiver vazia.
        </p>
      </div>

      <BootstrapAdminForm />
    </div>
  );
}
