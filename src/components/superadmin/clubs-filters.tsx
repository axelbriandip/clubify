"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";

export function ClubsFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  // Búsqueda con debounce
  useEffect(() => {
    const current = params.get("q") ?? "";
    if (q === current) return;
    const t = setTimeout(() => update("q", q.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nombre o slug…"
          className="pl-8"
          aria-label="Buscar clubes"
        />
      </div>
      <NativeSelect
        className="sm:w-40"
        value={params.get("plan") ?? ""}
        onChange={(e) => update("plan", e.target.value)}
        aria-label="Filtrar por plan"
      >
        <option value="">Todos los planes</option>
        <option value="BASICO">Base</option>
        <option value="CLUB">Club</option>
        <option value="PRO">Pro</option>
      </NativeSelect>
      <NativeSelect
        className="sm:w-44"
        value={params.get("status") ?? ""}
        onChange={(e) => update("status", e.target.value)}
        aria-label="Filtrar por estado"
      >
        <option value="">Todos los estados</option>
        <option value="TRIAL">Trial</option>
        <option value="ACTIVO">Activo</option>
        <option value="SUSPENDIDO">Suspendido</option>
      </NativeSelect>
    </div>
  );
}
