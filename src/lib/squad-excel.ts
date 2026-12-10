import readXlsxFile, { type Row } from "read-excel-file/browser";
import writeXlsxFile, { type Row as WriteRow } from "write-excel-file/browser";
import type { DominantSide, MemberType } from "@/lib/clubs";

export type SquadImportRowPayload = {
  rowNumber: number;
  member_type: MemberType;
  first_name: string;
  last_name: string;
  position_or_role: string | null;
  jersey_number: number | null;
  birth_date: string | null;
  birth_city: string | null;
  birth_country: string | null;
  dominant_side: DominantSide | null;
  biography: string | null;
};

export type ParsedSquadImportRow = {
  rowNumber: number;
  status: "valid" | "warning" | "error";
  issues: string[];
  payload: SquadImportRowPayload | null;
  rawPreview: {
    first_name: string;
    last_name: string;
    member_type: string;
    position_or_role: string;
  };
};

export type SquadImportLabels = {
  errorEmptyFile: string;
  errorMissingHeaders: string;
  errorMissingFirstName: string;
  errorMissingLastName: string;
  errorInvalidMemberType: string;
  warnInvalidJersey: string;
  warnJerseyIgnoredForStaff: string;
  warnInvalidBirthDate: string;
  warnInvalidDominantSide: string;
  warnProFieldsIgnored: string;
};

const DEFAULT_IMPORT_LABELS: SquadImportLabels = {
  errorEmptyFile: "El archivo no tiene filas de datos.",
  errorMissingHeaders:
    "Faltan columnas obligatorias: 'nombre' y 'apellido' en la primera fila.",
  errorMissingFirstName: "Falta el nombre.",
  errorMissingLastName: "Falta el apellido.",
  errorInvalidMemberType: "Tipo inválido (usá JUGADOR o STAFF).",
  warnInvalidJersey: "Número de camiseta inválido (debe ser 0 a 99); se omitió.",
  warnJerseyIgnoredForStaff: "Cuerpo técnico no lleva dorsal; se omitió.",
  warnInvalidBirthDate:
    "Fecha de nacimiento inválida (usá AAAA-MM-DD o DD/MM/AAAA); se omitió.",
  warnInvalidDominantSide:
    "Perfil hábil inválido (usá DERECHO, IZQUIERDO o AMBIDIESTRO); se omitió.",
  warnProFieldsIgnored:
    "Campos de ficha detallada ignorados en Plan Base.",
};

function normalizeHeader(raw: unknown): string {
  return String(raw ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
}

function cellToString(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getUTCFullYear();
    const m = String(val.getUTCMonth() + 1).padStart(2, "0");
    const d = String(val.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(val).trim();
}

function parseBirthDate(raw: unknown): { value: string | null; invalid: boolean } {
  if (raw === null || raw === undefined || String(raw).trim() === "") {
    return { value: null, invalid: false };
  }
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    const y = raw.getUTCFullYear();
    const m = String(raw.getUTCMonth() + 1).padStart(2, "0");
    const d = String(raw.getUTCDate()).padStart(2, "0");
    return { value: `${y}-${m}-${d}`, invalid: false };
  }
  const s = String(raw).trim();
  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(`${s}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s) {
      return { value: s, invalid: false };
    }
    return { value: null, invalid: true };
  }
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const d = new Date(`${iso}T00:00:00Z`);
    if (
      !Number.isNaN(d.getTime()) &&
      d.getUTCFullYear() === year &&
      d.getUTCMonth() + 1 === month &&
      d.getUTCDate() === day
    ) {
      return { value: iso, invalid: false };
    }
    return { value: null, invalid: true };
  }
  return { value: null, invalid: true };
}

function parseMemberType(raw: string): { value: MemberType | null; invalid: boolean } {
  if (!raw) return { value: "PLAYER", invalid: false };
  const norm = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();
  if (norm === "PLAYER" || norm === "JUGADOR" || norm === "JUGADORA") {
    return { value: "PLAYER", invalid: false };
  }
  if (
    norm === "STAFF" ||
    norm === "CUERPO TECNICO" ||
    norm === "CUERPO_TECNICO" ||
    norm === "DT"
  ) {
    return { value: "STAFF", invalid: false };
  }
  return { value: null, invalid: true };
}

function parseDominantSide(
  raw: string
): { value: DominantSide | null; invalid: boolean } {
  if (!raw) return { value: null, invalid: false };
  const norm = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();
  if (norm === "DERECHO" || norm === "DERECHA" || norm === "RIGHT") {
    return { value: "DERECHO", invalid: false };
  }
  if (norm === "IZQUIERDO" || norm === "IZQUIERDA" || norm === "LEFT") {
    return { value: "IZQUIERDO", invalid: false };
  }
  if (norm === "AMBIDIESTRO" || norm === "AMBIDIESTRA" || norm === "BOTH") {
    return { value: "AMBIDIESTRO", invalid: false };
  }
  return { value: null, invalid: true };
}

function parseCsvText(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/, 1)[0] ?? "";
  const commaCount = (firstLine.match(/,/g) ?? []).length;
  const semiCount = (firstLine.match(/;/g) ?? []).length;
  const delimiter = semiCount > commaCount ? ";" : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

const HEADER_ALIASES: Record<string, string> = {
  tipo: "member_type",
  member_type: "member_type",
  type: "member_type",
  nombre: "first_name",
  first_name: "first_name",
  name: "first_name",
  apellido: "last_name",
  last_name: "last_name",
  surname: "last_name",
  posicion: "position_or_role",
  cargo: "position_or_role",
  posicion_o_cargo: "position_or_role",
  position_or_role: "position_or_role",
  position: "position_or_role",
  role: "position_or_role",
  numero_camiseta: "jersey_number",
  camiseta: "jersey_number",
  dorsal: "jersey_number",
  jersey_number: "jersey_number",
  numero: "jersey_number",
  fecha_nacimiento: "birth_date",
  nacimiento: "birth_date",
  birth_date: "birth_date",
  ciudad_nacimiento: "birth_city",
  ciudad: "birth_city",
  birth_city: "birth_city",
  pais_nacimiento: "birth_country",
  pais: "birth_country",
  birth_country: "birth_country",
  perfil_habil: "dominant_side",
  pie_habil: "dominant_side",
  dominant_side: "dominant_side",
  biografia: "biography",
  bio: "biography",
  biography: "biography",
};

export async function parseSquadImportFile(
  file: File,
  options: {
    allowProFields: boolean;
    labels?: Partial<SquadImportLabels>;
  }
): Promise<
  | { ok: true; rows: ParsedSquadImportRow[] }
  | { ok: false; error: string }
> {
  const l: SquadImportLabels = {
    ...DEFAULT_IMPORT_LABELS,
    ...options.labels,
  };

  let rawRows: (Row | string[])[];
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".csv")) {
    const text = await file.text();
    rawRows = parseCsvText(text);
  } else {
    const sheets = await readXlsxFile(file);
    rawRows = sheets[0]?.data ?? [];
  }

  if (!rawRows || rawRows.length < 2) {
    return { ok: false, error: l.errorEmptyFile };
  }

  const headerRow = rawRows[0];
  const colIndex: Record<string, number> = {};
  headerRow.forEach((cell, idx) => {
    const norm = normalizeHeader(cell);
    const canonical = HEADER_ALIASES[norm];
    if (canonical && colIndex[canonical] === undefined) {
      colIndex[canonical] = idx;
    }
  });

  if (colIndex.first_name === undefined || colIndex.last_name === undefined) {
    return { ok: false, error: l.errorMissingHeaders };
  }

  const parsed: ParsedSquadImportRow[] = [];

  for (let i = 1; i < rawRows.length; i++) {
    const row = rawRows[i];
    const hasAnyValue = row.some((c) => cellToString(c) !== "");
    if (!hasAnyValue) continue;

    const get = (key: string) =>
      colIndex[key] !== undefined ? row[colIndex[key]] : undefined;

    const first_name = cellToString(get("first_name"));
    const last_name = cellToString(get("last_name"));
    const rawType = cellToString(get("member_type"));
    const position_or_role = cellToString(get("position_or_role")) || null;
    const rawJersey = cellToString(get("jersey_number"));
    const rawBirthDate = get("birth_date");
    const rawCity = cellToString(get("birth_city")) || null;
    const rawCountry = cellToString(get("birth_country")) || null;
    const rawSide = cellToString(get("dominant_side"));
    const rawBio = cellToString(get("biography")) || null;

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!first_name) errors.push(l.errorMissingFirstName);
    if (!last_name) errors.push(l.errorMissingLastName);

    const typeRes = parseMemberType(rawType);
    if (typeRes.invalid || !typeRes.value) {
      errors.push(l.errorInvalidMemberType);
    }
    const member_type: MemberType = typeRes.value ?? "PLAYER";

    let jersey_number: number | null = null;
    if (rawJersey !== "") {
      if (member_type === "STAFF") {
        warnings.push(l.warnJerseyIgnoredForStaff);
      } else {
        const n = Number(rawJersey);
        if (!Number.isInteger(n) || n < 0 || n > 99) {
          warnings.push(l.warnInvalidJersey);
        } else {
          jersey_number = n;
        }
      }
    }

    const birthRes = parseBirthDate(rawBirthDate);
    if (birthRes.invalid) {
      warnings.push(l.warnInvalidBirthDate);
    }

    let birth_city: string | null = null;
    let birth_country: string | null = null;
    let dominant_side: DominantSide | null = null;
    let biography: string | null = null;

    const hasAnyProInput = Boolean(rawCity || rawCountry || rawSide || rawBio);
    if (options.allowProFields) {
      birth_city = rawCity;
      birth_country = rawCountry;
      biography = rawBio;
      const sideRes = parseDominantSide(rawSide);
      if (sideRes.invalid) {
        warnings.push(l.warnInvalidDominantSide);
      } else {
        dominant_side = sideRes.value;
      }
    } else if (hasAnyProInput) {
      warnings.push(l.warnProFieldsIgnored);
    }

    const issues = [...errors, ...warnings];
    const isError = errors.length > 0;
    const status: ParsedSquadImportRow["status"] = isError
      ? "error"
      : warnings.length > 0
      ? "warning"
      : "valid";

    parsed.push({
      rowNumber: i + 1,
      status,
      issues,
      rawPreview: {
        first_name: first_name || "—",
        last_name: last_name || "—",
        member_type,
        position_or_role: position_or_role || "—",
      },
      payload: isError
        ? null
        : {
            rowNumber: i + 1,
            member_type,
            first_name,
            last_name,
            position_or_role,
            jersey_number,
            birth_date: birthRes.value,
            birth_city,
            birth_country,
            dominant_side,
            biography,
          },
    });
  }

  if (parsed.length === 0) {
    return { ok: false, error: l.errorEmptyFile };
  }

  return { ok: true, rows: parsed };
}

function getTemplateRows(allowProFields: boolean): string[][] {
  const baseHeaders = [
    "tipo",
    "nombre",
    "apellido",
    "posicion_o_cargo",
    "numero_camiseta",
    "fecha_nacimiento",
  ];
  const proHeaders = [
    "ciudad_nacimiento",
    "pais_nacimiento",
    "perfil_habil",
    "biografia",
  ];
  const headers = allowProFields ? [...baseHeaders, ...proHeaders] : baseHeaders;

  const samplePlayerBase = [
    "JUGADOR",
    "Mateo",
    "Fernández",
    "Delantero",
    "9",
    "2001-05-14",
  ];
  const samplePlayerPro = [
    "Córdoba",
    "Argentina",
    "DERECHO",
    "Goleador surgido de las inferiores.",
  ];
  const sampleStaffBase = [
    "STAFF",
    "Carlos",
    "Gómez",
    "Director Técnico",
    "",
    "1978-11-02",
  ];
  const sampleStaffPro = ["Rosario", "Argentina", "", ""];

  return [
    headers,
    allowProFields ? [...samplePlayerBase, ...samplePlayerPro] : samplePlayerBase,
    allowProFields ? [...sampleStaffBase, ...sampleStaffPro] : sampleStaffBase,
  ];
}

export async function downloadSquadTemplateXlsx(
  fileName: string,
  allowProFields: boolean
): Promise<void> {
  const rows = getTemplateRows(allowProFields);
  const sheetData: WriteRow[] = rows.map((row, rowIndex) =>
    row.map((val) => ({
      value: val,
      type: String,
      fontWeight: rowIndex === 0 ? ("bold" as const) : undefined,
    }))
  );
  await writeXlsxFile(sheetData).toFile(
    fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`
  );
}

export function downloadSquadTemplateCsv(
  fileName: string,
  allowProFields: boolean
): void {
  const rows = getTemplateRows(allowProFields);
  const escapeCsv = (cell: string) => {
    if (/[",\n\r;]/.test(cell)) {
      return `"${cell.replace(/"/g, '""')}"`;
    }
    return cell;
  };
  const csv = `\uFEFF${rows.map((r) => r.map(escapeCsv).join(",")).join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.endsWith(".csv") ? fileName : `${fileName}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
