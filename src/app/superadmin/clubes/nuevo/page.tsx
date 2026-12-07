import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { LinkButton } from "@/components/ui/link-button";
import { NewClubForm } from "@/components/superadmin/new-club-form";

export default function NewClubPage() {
  return (
    <div className="space-y-6">
      <div>
        <LinkButton href="/superadmin" variant="ghost" size="sm" className="-ml-2.5">
          <ArrowLeft />
          Volver a clubes
        </LinkButton>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Nuevo club</h1>
        <p className="text-sm text-muted-foreground">
          Se creará el club y su usuario administrador.
        </p>
      </div>
      <Suspense fallback={null}>
        <NewClubForm />
      </Suspense>
    </div>
  );
}
