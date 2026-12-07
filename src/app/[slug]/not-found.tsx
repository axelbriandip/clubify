import Link from "next/link";
import { SearchX } from "lucide-react";

export default function PublicClubNotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-xs ring-1 ring-slate-200">
        <SearchX className="h-7 w-7" />
      </div>
      <h1 className="font-club-display mt-5 text-3xl font-extrabold tracking-tight text-slate-900 uppercase sm:text-4xl">
        Página no encontrada
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        El club o el contenido que estás buscando no existe o ya no se encuentra
        disponible.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
