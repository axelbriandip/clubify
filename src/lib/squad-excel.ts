import readXlsxFile, { type Row } from "read-excel-file/browser";
import writeXlsxFile, { type Row as WriteRow } from "write-excel-file/browser";
import type { DominantSide, MemberType, SquadMemberGender } from "@/lib/clubs";

export type SquadImportRowPayload = {
  rowNumber: number;
  member_type: MemberType;
  first_name: string;
  last_name: string;
  gender: SquadMemberGender;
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
    gender: SquadMemberGender;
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
  warnInvalidGender: string;
  warnInvalidJersey: string;
  warnJerseyIgnoredForStaff: string;
  warnInvalidBirthDate: string;
  warnInvalidDominantSide: string;
  warnProFieldsIgnored: string;
};

const DEFAULT_IMPORT_LABELS: SquadImportLabels = {
  errorEmptyFile: "El archivo no tiene filas de datos.",
  errorMissingHeaders:
    "No encontramos la fila de encabezados con las columnas obligatorias ('nombre' y 'apellido').",
  errorMissingFirstName: "Falta el nombre.",
  errorMissingLastName: "Falta el apellido.",
  errorInvalidMemberType: "Tipo inválido (usá JUGADOR o STAFF).",
  warnInvalidGender: "Género inválido (usá M, F o N); se asignó M.",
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
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(`${s}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s) {
      return { value: s, invalid: false };
    }
    return { value: null, invalid: true };
  }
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

function parseGender(raw: string): {
  value: SquadMemberGender;
  invalid: boolean;
} {
  if (!raw) return { value: "M", invalid: false };
  const norm = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();
  if (norm === "M" || norm === "MASCULINO" || norm === "MALE" || norm === "H") {
    return { value: "M", invalid: false };
  }
  if (norm === "F" || norm === "FEMENINO" || norm === "FEMALE") {
    return { value: "F", invalid: false };
  }
  if (norm === "N" || norm === "NEUTRO" || norm === "NEUTRAL" || norm === "X") {
    return { value: "N", invalid: false };
  }
  return { value: "M", invalid: true };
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
  genero: "gender",
  gender: "gender",
  sexo: "gender",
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

function findHeaderRow(rawRows: (Row | string[])[]): {
  headerIndex: number;
  colIndex: Record<string, number>;
} | null {
  const limit = Math.min(rawRows.length, 30);
  for (let r = 0; r < limit; r++) {
    const row = rawRows[r];
    const colIndex: Record<string, number> = {};
    row.forEach((cell, idx) => {
      const strVal = cellToString(cell);
      if (strVal.length > 40) return;
      const norm = normalizeHeader(strVal);
      const canonical = HEADER_ALIASES[norm];
      if (canonical && colIndex[canonical] === undefined) {
        colIndex[canonical] = idx;
      }
    });
    if (colIndex.first_name !== undefined && colIndex.last_name !== undefined) {
      return { headerIndex: r, colIndex };
    }
  }
  return null;
}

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

  const foundHeader = findHeaderRow(rawRows);
  if (!foundHeader) {
    return { ok: false, error: l.errorMissingHeaders };
  }

  const { headerIndex, colIndex } = foundHeader;
  const parsed: ParsedSquadImportRow[] = [];

  for (let i = headerIndex + 1; i < rawRows.length; i++) {
    const row = rawRows[i];
    const hasAnyValue = row.some((c) => cellToString(c) !== "");
    if (!hasAnyValue) continue;

    const get = (key: string) =>
      colIndex[key] !== undefined ? row[colIndex[key]] : undefined;

    const first_name = cellToString(get("first_name"));
    const last_name = cellToString(get("last_name"));
    const rawType = cellToString(get("member_type"));
    const rawGender = cellToString(get("gender"));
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

    const genderRes = parseGender(rawGender);
    if (genderRes.invalid) {
      warnings.push(l.warnInvalidGender);
    }
    const gender = genderRes.value;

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
        gender,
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
            gender,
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

function getTemplateData(allowProFields: boolean): {
  introRows: string[][];
  guideRow: string[];
  headers: string[];
  samples: string[][];
} {
  const baseHeaders = [
    "tipo",
    "nombre",
    "apellido",
    "genero",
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

  const baseGuide = [
    "Obligatoria (JUGADOR o STAFF)",
    "Obligatoria",
    "Obligatoria",
    "Opcional (M, F o N · default M)",
    "Opcional (ej. Delantero / DT)",
    "Opcional (0-99, solo JUGADOR)",
    "Opcional (AAAA-MM-DD o DD/MM/AAAA)",
  ];
  const proGuide = [
    "Opcional (Plan Club/Pro)",
    "Opcional (Plan Club/Pro)",
    "Opcional (DERECHO/IZQUIERDO/AMBIDIESTRO)",
    "Opcional (Plan Club/Pro)",
  ];
  const guideRow = allowProFields ? [...baseGuide, ...proGuide] : baseGuide;

  const introRows = [
    ["GREX:Club — Plantilla oficial de importación de Planteles"],
    [
      "Instrucciones: completá una persona por fila debajo de los encabezados. No renombres ni borres la fila de encabezados (tipo, nombre, apellido...). Podés borrar las filas de ejemplo antes de subir.",
    ],
    [],
  ];

  const samplePlayer1 = [
    "JUGADOR",
    "Mateo",
    "Fernández",
    "M",
    "Delantero",
    "9",
    "2001-05-14",
    ...(allowProFields
      ? ["Córdoba", "Argentina", "DERECHO", "Goleador surgido de las inferiores."]
      : []),
  ];
  const samplePlayer2 = [
    "JUGADOR",
    "Lucía",
    "Gómez",
    "F",
    "Arquera",
    "1",
    "2002-08-22",
    ...(allowProFields
      ? ["Rosario", "Argentina", "DERECHO", "Arquera titular del plantel."]
      : []),
  ];
  const sampleStaff = [
    "STAFF",
    "Carlos",
    "Paz",
    "M",
    "Director Técnico",
    "",
    "1978-11-02",
    ...(allowProFields ? ["Mendoza", "Argentina", "", ""] : []),
  ];

  return {
    introRows,
    guideRow,
    headers,
    samples: [samplePlayer1, samplePlayer2, sampleStaff],
  };
}

export function buildSquadTemplateFileName(
  categoryName?: string | null,
  ext: "xlsx" | "csv" = "xlsx"
): string {
  const slug = (categoryName ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const base = slug
    ? `plantilla-plantel-${slug}`
    : "plantilla-plantel-grexclub";
  return `${base}.${ext}`;
}

export async function downloadSquadTemplateXlsx(
  fileName: string,
  allowProFields: boolean
): Promise<void> {
  const { introRows, guideRow, headers, samples } =
    getTemplateData(allowProFields);

  const sheetData: WriteRow[] = [
    ...introRows.map((row) =>
      row.map((val, idx) => ({
        value: val,
        type: String,
        fontWeight: idx === 0 && row.length === 1 ? ("bold" as const) : undefined,
        color: "#192484",
      }))
    ),
    guideRow.map((val) => ({
      value: val,
      type: String,
      color: "#52525B",
      backgroundColor: "#F4F4F5",
    })),
    headers.map((val) => ({
      value: val,
      type: String,
      fontWeight: "bold" as const,
      color: "#FFFFFF",
      backgroundColor: "#192484",
    })),
    ...samples.map((row) =>
      row.map((val) => ({
        value: val,
        type: String,
      }))
    ),
  ];

  await writeXlsxFile(sheetData).toFile(
    fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`
  );
}

export function downloadSquadTemplateCsv(
  fileName: string,
  allowProFields: boolean
): void {
  const { headers, samples } = getTemplateData(allowProFields);
  const rows = [headers, ...samples];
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
