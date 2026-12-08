"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ListChecks, Loader2, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClubWithAdmin } from "@/app/superadmin/actions";
import { ClubFields, Field } from "@/components/superadmin/club-fields";
import { PasswordField } from "@/components/superadmin/password-field";

type Credentials = {
  clubId: string;
  clubName: string;
  loginUrl: string;
  email: string;
  password: string;
};

function credentialsText(c: Credentials) {
  return [
    `Acceso a Grex Club — ${c.clubName}`,
    "",
    `Ingresá en: ${c.loginUrl}`,
    `Email: ${c.email}`,
    `Contraseña temporal: ${c.password}`,
    "",
    "Te recomendamos cambiar la contraseña después de ingresar.",
  ].join("\n");
}

export function NewClubForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [password, setPassword] = useState("");
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [copied, setCopied] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const clubName = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const pwd = String(formData.get("password") ?? "");

    startTransition(async () => {
      const result = await createClubWithAdmin(formData);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Club creado.");
      // La contraseña solo vive en memoria del cliente (no va por URL).
      setCredentials({
        clubId: result.data!.clubId,
        clubName,
        loginUrl: `${window.location.origin}/login`,
        email,
        password: pwd,
      });
    });
  }

  async function copy() {
    if (!credentials) return;
    try {
      await navigator.clipboard.writeText(credentialsText(credentials));
      setCopied(true);
      toast.success("Datos de acceso copiados.");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("No se pudo copiar. Seleccioná el texto manualmente.");
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Club</CardTitle>
            <CardDescription>Datos generales y plan contratado.</CardDescription>
          </CardHeader>
          <CardContent>
            <ClubFields mode="create" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usuario administrador inicial</CardTitle>
            <CardDescription>
              Cuenta ADMIN_CLUB del club. Al crear el club vas a poder copiar
              los datos de acceso.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Email *" htmlFor="email">
              <Input id="email" name="email" type="email" required autoComplete="off" />
            </Field>
            <Field label="Contraseña temporal *" htmlFor="password">
              <PasswordField value={password} onChange={setPassword} required />
            </Field>
            <Field label="Nombre" htmlFor="first_name">
              <Input id="first_name" name="first_name" />
            </Field>
            <Field label="Apellido" htmlFor="last_name">
              <Input id="last_name" name="last_name" />
            </Field>
            <Field label="Cargo" htmlFor="job_title">
              <Input id="job_title" name="job_title" placeholder="Presidente, CM…" />
            </Field>
            <Field label="Teléfono" htmlFor="phone">
              <Input id="phone" name="phone" type="tel" />
            </Field>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pending || !!credentials}>
            {pending && <Loader2 className="animate-spin" />}
            Crear club
          </Button>
        </div>
      </form>

      <Dialog open={!!credentials} onOpenChange={() => {}}>
        <DialogContent showCloseButton={false} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Club creado</DialogTitle>
            <DialogDescription>
              Copiá los datos de acceso ahora: la contraseña no se vuelve a
              mostrar.
            </DialogDescription>
          </DialogHeader>
          {credentials && (
            <>
              <dl className="space-y-2 rounded-lg border bg-muted/40 p-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Club</dt>
                  <dd className="font-medium">{credentials.clubName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Ingreso</dt>
                  <dd className="break-all font-medium">{credentials.loginUrl}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="break-all font-medium">{credentials.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Contraseña temporal
                  </dt>
                  <dd className="font-mono font-medium">{credentials.password}</dd>
                </div>
              </dl>
              <Button onClick={copy} size="lg">
                {copied ? <Check /> : <Copy />}
                {copied ? "¡Copiado!" : "Copiar datos de acceso"}
              </Button>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => router.push("/superadmin")}
                >
                  <ListChecks />
                  Volver al listado
                </Button>
                <Button
                  onClick={() =>
                    router.push(`/superadmin/clubes/${credentials.clubId}`)
                  }
                >
                  <Settings2 />
                  Ir a la ficha del club
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
