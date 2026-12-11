"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import { bulkImportSquadMembers } from "@/app/admin/club/[clubId]/planteles-actions";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type { AppLocale } from "@/lib/i18n/types";
import {
  buildSquadTemplateFileName,
  downloadSquadTemplateCsv,
  downloadSquadTemplateXlsx,
  parseSquadImportFile,
  type ParsedSquadImportRow,
  type SquadImportLabels,
} from "@/lib/squad-excel";

type ImportCopy = {
  title: string;
  desc: (categoryName: string) => string;
  step1Title: string;
  step1Desc: string;
  downloadXlsx: string;
  downloadCsv: string;
  step2Title: string;
  step2Desc: string;
  chooseFile: string;
  parsing: string;
  summaryValid: (n: number) => string;
  summaryWarn: (n: number) => string;
  summaryError: (n: number) => string;
  colRow: string;
  colName: string;
  colType: string;
  colRole: string;
  colStatus: string;
  importBtn: (n: number) => string;
  importedToast: (inserted: number, createdRoles: number) => string;
  labels: SquadImportLabels;
};

const IMPORT_COPY: Record<AppLocale, ImportCopy> = {
  "es-AR": {
    title: "Importación masiva desde Excel / CSV",
    desc: (cat) =>
      `Cargá jugadores y cuerpo técnico en "${cat}". Las posiciones o cargos nuevos se crean automáticamente.`,
    step1Title: "1. Descargá la plantilla",
    step1Desc:
      "Completá tus integrantes respetando los encabezados. Podés usar Excel (.xlsx) o CSV.",
    downloadXlsx: "Descargar plantilla .xlsx",
    downloadCsv: "Descargar .csv",
    step2Title: "2. Subí el archivo y revisá la vista previa",
    step2Desc:
      "Validamos cada fila antes de guardar. Las filas con errores no se importan.",
    chooseFile: "Elegir archivo (.xlsx o .csv)",
    parsing: "Leyendo archivo…",
    summaryValid: (n) => `${n} listas`,
    summaryWarn: (n) => `${n} con avisos`,
    summaryError: (n) => `${n} con errores`,
    colRow: "Fila",
    colName: "Nombre y apellido",
    colType: "Tipo",
    colRole: "Posición / Cargo",
    colStatus: "Estado",
    importBtn: (n) => `Importar ${n} integrantes`,
    importedToast: (ins, roles) =>
      roles > 0
        ? `Se importaron ${ins} integrantes y se crearon ${roles} posiciones/cargos nuevos.`
        : `Se importaron ${ins} integrantes correctamente.`,
    labels: {
      errorEmptyFile: "El archivo no tiene filas de datos.",
      errorMissingHeaders:
        "Faltan columnas obligatorias: 'nombre' y 'apellido' en la primera fila.",
      errorMissingFirstName: "Falta el nombre.",
      errorMissingLastName: "Falta el apellido.",
      errorInvalidMemberType: "Tipo inválido (usá JUGADOR o STAFF).",
      warnInvalidGender: "Género inválido (usá M, F o N); se asignó M.",
      warnInvalidJersey:
        "Número de camiseta inválido (debe ser 0 a 99); se omitió.",
      warnJerseyIgnoredForStaff: "Cuerpo técnico no lleva dorsal; se omitió.",
      warnInvalidBirthDate:
        "Fecha inválida (usá AAAA-MM-DD o DD/MM/AAAA); se omitió.",
      warnInvalidDominantSide:
        "Perfil hábil inválido (DERECHO, IZQUIERDO o AMBIDIESTRO); se omitió.",
      warnProFieldsIgnored:
        "Campos de ficha detallada ignorados en Plan Base.",
    },
  },
  "es-ES": {
    title: "Importación masiva desde Excel / CSV",
    desc: (cat) =>
      `Carga jugadores y cuerpo técnico en "${cat}". Las posiciones o cargos nuevos se crean automáticamente.`,
    step1Title: "1. Descarga la plantilla",
    step1Desc:
      "Completa los integrantes respetando las cabeceras. Puedes usar Excel (.xlsx) o CSV.",
    downloadXlsx: "Descargar plantilla .xlsx",
    downloadCsv: "Descargar .csv",
    step2Title: "2. Sube el archivo y revisa la vista previa",
    step2Desc:
      "Validamos cada fila antes de guardar. Las filas con errores no se importan.",
    chooseFile: "Elegir archivo (.xlsx o .csv)",
    parsing: "Leyendo archivo…",
    summaryValid: (n) => `${n} listas`,
    summaryWarn: (n) => `${n} con avisos`,
    summaryError: (n) => `${n} con errores`,
    colRow: "Fila",
    colName: "Nombre y apellidos",
    colType: "Tipo",
    colRole: "Posición / Cargo",
    colStatus: "Estado",
    importBtn: (n) => `Importar ${n} integrantes`,
    importedToast: (ins, roles) =>
      roles > 0
        ? `Se importaron ${ins} integrantes y se crearon ${roles} posiciones/cargos nuevos.`
        : `Se importaron ${ins} integrantes correctamente.`,
    labels: {
      errorEmptyFile: "El archivo no contiene filas de datos.",
      errorMissingHeaders:
        "Faltan columnas obligatorias: 'nombre' y 'apellido' en la primera fila.",
      errorMissingFirstName: "Falta el nombre.",
      errorMissingLastName: "Falta el apellido.",
      errorInvalidMemberType: "Tipo no válido (usa JUGADOR o STAFF).",
      warnInvalidGender: "Género no válido (usa M, F o N); se asignó M.",
      warnInvalidJersey:
        "Dorsal no válido (debe ser de 0 a 99); se ha omitido.",
      warnJerseyIgnoredForStaff: "El cuerpo técnico no lleva dorsal; se ha omitido.",
      warnInvalidBirthDate:
        "Fecha no válida (usa AAAA-MM-DD o DD/MM/AAAA); se ha omitido.",
      warnInvalidDominantSide:
        "Perfil hábil no válido (DERECHO, IZQUIERDO o AMBIDIESTRO); se ha omitido.",
      warnProFieldsIgnored:
        "Campos de ficha detallada ignorados en Plan Base.",
    },
  },
  en: {
    title: "Bulk import from Excel / CSV",
    desc: (cat) =>
      `Import players and coaching staff into "${cat}". New positions or roles are created automatically.`,
    step1Title: "1. Download template",
    step1Desc:
      "Fill in your squad members keeping the header names. Works with Excel (.xlsx) or CSV.",
    downloadXlsx: "Download .xlsx template",
    downloadCsv: "Download .csv",
    step2Title: "2. Upload file & review preview",
    step2Desc:
      "We validate every row before saving. Rows with errors will be skipped.",
    chooseFile: "Choose file (.xlsx or .csv)",
    parsing: "Reading file…",
    summaryValid: (n) => `${n} ready`,
    summaryWarn: (n) => `${n} warnings`,
    summaryError: (n) => `${n} errors`,
    colRow: "Row",
    colName: "Full name",
    colType: "Type",
    colRole: "Position / Role",
    colStatus: "Status",
    importBtn: (n) => `Import ${n} members`,
    importedToast: (ins, roles) =>
      roles > 0
        ? `Imported ${ins} members and created ${roles} new positions/roles.`
        : `Imported ${ins} members successfully.`,
    labels: {
      errorEmptyFile: "The file has no data rows.",
      errorMissingHeaders:
        "Missing required columns: 'nombre'/'first_name' and 'apellido'/'last_name'.",
      errorMissingFirstName: "Missing first name.",
      errorMissingLastName: "Missing last name.",
      errorInvalidMemberType: "Invalid type (use JUGADOR/PLAYER or STAFF).",
      warnInvalidGender: "Invalid gender (use M, F, or N); defaulted to M.",
      warnInvalidJersey: "Invalid jersey number (must be 0–99); skipped.",
      warnJerseyIgnoredForStaff: "Staff members don't use jersey numbers; skipped.",
      warnInvalidBirthDate:
        "Invalid birth date (use YYYY-MM-DD or DD/MM/YYYY); skipped.",
      warnInvalidDominantSide:
        "Invalid dominant side (DERECHO, IZQUIERDO, or AMBIDIESTRO); skipped.",
      warnProFieldsIgnored:
        "Detailed profile fields ignored on Base Plan.",
    },
  },
};

export function SquadExcelImportDialog({
  clubId,
  categoryId,
  categoryName,
  allowProFields,
  open,
  onOpenChange,
}: {
  clubId: string;
  categoryId: string;
  categoryName: string;
  allowProFields: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);
  const t = IMPORT_COPY[adminLocale];

  const fileRef = useRef<HTMLInputElement>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedSquadImportRow[]>([]);
  const [pending, startTransition] = useTransition();

  const validPayloads = rows
    .map((r) => r.payload)
    .filter((p): p is NonNullable<typeof p> => p !== null);
  const validCount = rows.filter((r) => r.status === "valid").length;
  const warnCount = rows.filter((r) => r.status === "warning").length;
  const errorCount = rows.filter((r) => r.status === "error").length;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setParsing(true);
    setParseError(null);
    setFileName(file.name);
    setRows([]);

    try {
      const res = await parseSquadImportFile(file, {
        allowProFields,
        labels: t.labels,
      });
      if (!res.ok) {
        setParseError(res.error);
      } else {
        setRows(res.rows);
      }
    } catch {
      setParseError(t.labels.errorEmptyFile);
    } finally {
      setParsing(false);
    }
  }

  function handleConfirmImport() {
    if (validPayloads.length === 0) return;
    startTransition(async () => {
      const res = await bulkImportSquadMembers(
        clubId,
        categoryId,
        validPayloads
      );
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const inserted = res.data?.inserted ?? validPayloads.length;
      const createdRoles = res.data?.createdRoles ?? 0;
      toast.success(t.importedToast(inserted, createdRoles));
      setRows([]);
      setFileName(null);
      setParseError(null);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) {
          setRows([]);
          setFileName(null);
          setParseError(null);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="size-5 text-primary" />
            {t.title}
          </DialogTitle>
          <DialogDescription>{t.desc(categoryName)}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Paso 1: Descargar plantilla */}
          <div className="space-y-2.5 rounded-xl border border-border bg-muted/20 p-3.5">
            <div>
              <p className="text-sm font-semibold">{t.step1Title}</p>
              <p className="text-xs text-muted-foreground">{t.step1Desc}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 sm:min-h-8"
                onClick={() =>
                  void downloadSquadTemplateXlsx(
                    buildSquadTemplateFileName(categoryName, "xlsx"),
                    allowProFields
                  )
                }
              >
                <Download className="size-3.5" />
                {t.downloadXlsx}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 sm:min-h-8"
                onClick={() =>
                  downloadSquadTemplateCsv(
                    buildSquadTemplateFileName(categoryName, "csv"),
                    allowProFields
                  )
                }
              >
                <Download className="size-3.5" />
                {t.downloadCsv}
              </Button>
            </div>
          </div>

          {/* Paso 2: Subir y previsualizar */}
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">{t.step2Title}</p>
                <p className="text-xs text-muted-foreground">{t.step2Desc}</p>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
                onChange={handleFileChange}
                className="sr-only"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10 sm:min-h-8"
                disabled={parsing || pending}
                onClick={() => fileRef.current?.click()}
              >
                {parsing ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Upload className="size-3.5" />
                )}
                {parsing ? t.parsing : t.chooseFile}
              </Button>
            </div>

            {fileName && (
              <p className="text-xs font-medium text-muted-foreground">
                {fileName}
              </p>
            )}

            {parseError && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {rows.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <CheckCircle2 className="size-3 text-emerald-600" />
                    {t.summaryValid(validCount)}
                  </Badge>
                  {warnCount > 0 && (
                    <Badge variant="outline" className="gap-1 border-amber-400 text-amber-700 dark:text-amber-300">
                      <AlertTriangle className="size-3" />
                      {t.summaryWarn(warnCount)}
                    </Badge>
                  )}
                  {errorCount > 0 && (
                    <Badge variant="destructive" className="gap-1">
                      <AlertCircle className="size-3" />
                      {t.summaryError(errorCount)}
                    </Badge>
                  )}
                </div>

                <div className="max-h-60 overflow-auto rounded-lg border border-border bg-background">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 border-b bg-muted/80 text-[11px] font-semibold text-muted-foreground">
                      <tr>
                        <th className="px-2.5 py-2">{t.colRow}</th>
                        <th className="px-2.5 py-2">{t.colName}</th>
                        <th className="px-2.5 py-2">{t.colType}</th>
                        <th className="px-2.5 py-2">{t.colRole}</th>
                        <th className="px-2.5 py-2">{t.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {rows.map((r) => (
                        <tr key={r.rowNumber}>
                          <td className="px-2.5 py-1.5 font-mono text-muted-foreground">
                            {r.rowNumber}
                          </td>
                          <td className="px-2.5 py-1.5 font-medium">
                            {r.rawPreview.first_name} {r.rawPreview.last_name}
                          </td>
                          <td className="px-2.5 py-1.5">
                            {r.rawPreview.member_type} · {r.rawPreview.gender}
                          </td>
                          <td className="px-2.5 py-1.5">
                            {r.rawPreview.position_or_role}
                          </td>
                          <td className="px-2.5 py-1.5">
                            {r.status === "valid" ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="size-3.5" />
                                OK
                              </span>
                            ) : r.status === "warning" ? (
                              <span className="text-amber-700 dark:text-amber-300">
                                {r.issues.join(" ")}
                              </span>
                            ) : (
                              <span className="text-destructive">
                                {r.issues.join(" ")}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {copy.common.cancel}
          </Button>
          <Button
            type="button"
            disabled={pending || validPayloads.length === 0}
            onClick={handleConfirmImport}
          >
            {pending && <Loader2 className="animate-spin" />}
            {t.importBtn(validPayloads.length)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
