"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { ClubColorPicker } from "@/components/shared/club-color-picker";
import {
  CLUB_STATUSES,
  PLAN_LABELS,
  PLAN_TYPES,
  STATUS_LABELS,
  type Club,
  type ClubStatus,
  type PlanType,
} from "@/lib/clubs";
import {
  GRACE_DAYS,
  addDays,
  formatDate,
  todayISO,
} from "@/lib/format";
import { PLAN_LIMITS } from "@/lib/plan-limits";
import {
  APP_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_META,
} from "@/lib/i18n/types";
import { CLUB_TIMEZONES, DEFAULT_TIME_ZONE } from "@/lib/timezones";
import { slugify } from "@/lib/validation";

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const TRIAL_DAYS = 15;
const ACTIVE_DAYS = 30;
const PAYMENT_LEAD_DAYS = 5;

function planDays(status: ClubStatus) {
  return status === "TRIAL" ? TRIAL_DAYS : ACTIVE_DAYS;
}

/**
 * Campos del club, compartidos entre el alta y la edición.
 * - Alta (`autoSlug`/`autoDates`): estado solo Trial/Activo y fechas autocalculadas.
 * - Edición: sin autocálculo; solo botones rápidos para el fin del plan.
 */
export function ClubFields({
  club,
  mode = "edit",
}: {
  club?: Club;
  mode?: "create" | "edit";
}) {
  const isCreate = mode === "create";

  const [name, setName] = useState(club?.name ?? "");
  const [slug, setSlug] = useState(club?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isCreate);
  const [plan, setPlan] = useState<PlanType>(club?.plan_type ?? "BASICO");
  const [status, setStatus] = useState<ClubStatus>(club?.status ?? "TRIAL");

  const initialStart = club?.plan_start_date ?? (isCreate ? todayISO() : "");
  const initialEnd = isCreate
    ? addDays(initialStart, planDays("TRIAL"))
    : (club?.plan_end_date ?? "");
  const initialNext = isCreate
    ? addDays(initialEnd, -PAYMENT_LEAD_DAYS)
    : (club?.next_payment_date ?? "");

  const [start, setStart] = useState(initialStart);
  const [end, setEnd] = useState(initialEnd);
  const [next, setNext] = useState(initialNext);
  const [endTouched, setEndTouched] = useState(false);
  const [nextTouched, setNextTouched] = useState(false);
  const [primaryColor, setPrimaryColor] = useState(
    club?.primary_color ?? "#0B1B33"
  );
  const [secondaryColor, setSecondaryColor] = useState(
    club?.secondary_color ?? ""
  );

  /** Recalcula fin y próximo pago en el alta, respetando lo editado a mano. */
  function recalc(
    nextStart: string,
    nextStatus: ClubStatus,
    force = false,
    daysOverride?: number
  ) {
    if (!isCreate || !nextStart) return;
    let newEnd = end;
    if (force || !endTouched) {
      newEnd = addDays(nextStart, daysOverride ?? planDays(nextStatus));
      setEnd(newEnd);
    }
    if (force || !nextTouched) {
      if (newEnd) setNext(addDays(newEnd, -PAYMENT_LEAD_DAYS));
    }
  }

  function quick(days: number) {
    const base = start || todayISO();
    if (!start) setStart(base);
    const newEnd = addDays(base, days);
    setEnd(newEnd);
    if (isCreate) {
      // Un botón rápido vuelve a activar el autocálculo.
      setEndTouched(false);
      setNextTouched(false);
      setNext(addDays(newEnd, -PAYMENT_LEAD_DAYS));
    }
  }

  const statusOptions = isCreate
    ? CLUB_STATUSES.filter((s) => s !== "SUSPENDIDO")
    : CLUB_STATUSES;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre del club *" htmlFor="name">
        <Input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
      </Field>
      <Field label="Nombre corto" htmlFor="short_name">
        <Input
          id="short_name"
          name="short_name"
          defaultValue={club?.short_name ?? ""}
        />
      </Field>
      <Field
        label="Bajada en el pie de página (opcional)"
        htmlFor="footer_tagline"
        hint="Texto corto que aparece debajo del nombre del club en el footer."
        className="sm:col-span-2"
      >
        <Input
          id="footer_tagline"
          name="footer_tagline"
          maxLength={100}
          placeholder="Ej: Río Grande, Tierra del Fuego · Fundado en 1985"
          defaultValue={club?.footer_tagline ?? ""}
        />
      </Field>
      <Field
        label="Slug *"
        htmlFor="slug"
        hint="Minúsculas, números y guiones. Ej: club-central"
        className="sm:col-span-2"
      >
        <Input
          id="slug"
          name="slug"
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          title="Minúsculas, números y guiones (ej: club-central)"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase());
          }}
        />
      </Field>
      <Field label="Plan" htmlFor="plan_type">
        <NativeSelect
          id="plan_type"
          name="plan_type"
          value={plan}
          onChange={(e) => setPlan(e.target.value as PlanType)}
        >
          {PLAN_TYPES.map((p) => (
            <option key={p} value={p}>
              {PLAN_LABELS[p]}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field
        label={isCreate ? "Estado inicial" : "Estado"}
        htmlFor="status"
      >
        <NativeSelect
          id="status"
          name="status"
          value={status}
          onChange={(e) => {
            const s = e.target.value as ClubStatus;
            setStatus(s);
            recalc(start, s);
          }}
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Inicio del plan" htmlFor="plan_start_date">
        <Input
          id="plan_start_date"
          name="plan_start_date"
          type="date"
          value={start}
          onChange={(e) => {
            setStart(e.target.value);
            recalc(e.target.value, status);
          }}
        />
      </Field>
      <Field label="Fin del plan" htmlFor="plan_end_date">
        <div className="flex gap-2">
          <Input
            id="plan_end_date"
            name="plan_end_date"
            type="date"
            value={end}
            onChange={(e) => {
              const v = e.target.value;
              setEnd(v);
              if (isCreate) {
                setEndTouched(true);
                if (!nextTouched && v) setNext(addDays(v, -PAYMENT_LEAD_DAYS));
              }
            }}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => quick(TRIAL_DAYS)}
          >
            +15 días (Trial)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => quick(ACTIVE_DAYS)}
          >
            +30 días
          </Button>
        </div>
      </Field>
      <Field
        label="Próximo pago"
        htmlFor="next_payment_date"
        hint={
          isCreate
            ? `Por defecto ${PAYMENT_LEAD_DAYS} días antes del fin del plan.`
            : undefined
        }
      >
        <Input
          id="next_payment_date"
          name="next_payment_date"
          type="date"
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            if (isCreate) setNextTouched(true);
          }}
        />
      </Field>
      <div className="flex items-end pb-1 text-sm text-muted-foreground">
        {end ? (
          <p>
            Vencimiento / límite de gracia:{" "}
            <strong className="text-foreground">
              {formatDate(addDays(end, GRACE_DAYS))}
            </strong>{" "}
            ({GRACE_DAYS} días después del fin del plan)
          </p>
        ) : (
          <p>Cargá el fin del plan para ver el límite de gracia.</p>
        )}
      </div>
      {PLAN_LIMITS[plan].canUseCustomDomain && (
        <Field
          label="Dominio propio"
          htmlFor="custom_domain"
          hint="Ej: clubcentral.com.ar"
        >
          <Input
            id="custom_domain"
            name="custom_domain"
            defaultValue={club?.custom_domain ?? ""}
          />
        </Field>
      )}
      <Field
        label="Idioma y formato regional"
        htmlFor="locale"
        hint="Idioma del sitio público y del panel del club."
      >
        <NativeSelect
          id="locale"
          name="locale"
          defaultValue={club?.locale ?? DEFAULT_LOCALE}
        >
          {APP_LOCALES.map((loc) => (
            <option key={loc} value={loc}>
              {LOCALE_META[loc].label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field
        label="Zona horaria del club"
        htmlFor="timezone"
        hint="Se usa para horarios de partidos y noticias programadas."
      >
        <NativeSelect
          id="timezone"
          name="timezone"
          defaultValue={club?.timezone ?? DEFAULT_TIME_ZONE}
        >
          {CLUB_TIMEZONES.map((tz) => (
            <option key={tz.value} value={tz.value}>
              {tz.label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field
        label="Tema predeterminado del sitio"
        htmlFor="default_theme"
        hint="Tema inicial que verán los visitantes en el sitio público."
      >
        <NativeSelect
          id="default_theme"
          name="default_theme"
          defaultValue={club?.default_theme ?? "light"}
        >
          <option value="light">Claro (por defecto)</option>
          <option value="dark">Oscuro</option>
        </NativeSelect>
      </Field>
      <Field
        label="Escudo sobre fondos claros"
        htmlFor="logo_on_light"
      >
        <NativeSelect
          id="logo_on_light"
          name="logo_on_light"
          defaultValue={club?.logo_on_light ?? "auto"}
        >
          <option value="auto">Automático (Original → Negro)</option>
          <option value="original">Escudo original</option>
          <option value="black">Escudo negro</option>
          <option value="white">Escudo blanco</option>
        </NativeSelect>
      </Field>
      <Field
        label="Escudo sobre fondos oscuros"
        htmlFor="logo_on_dark"
        className="sm:col-span-2"
      >
        <NativeSelect
          id="logo_on_dark"
          name="logo_on_dark"
          defaultValue={club?.logo_on_dark ?? "auto"}
        >
          <option value="auto">Automático (Blanco → Original)</option>
          <option value="white">Escudo blanco</option>
          <option value="original">Escudo original</option>
          <option value="black">Escudo negro</option>
        </NativeSelect>
      </Field>
      <div className="sm:col-span-2">
        <ClubColorPicker
          id="sa-primary-color"
          name="primary_color"
          label="Color principal *"
          value={primaryColor}
          onChange={setPrimaryColor}
        />
      </div>
      <div className="sm:col-span-2">
        <ClubColorPicker
          id="sa-secondary-color"
          name="secondary_color"
          label="Color secundario (opcional)"
          value={secondaryColor}
          onChange={setSecondaryColor}
          optional
          noneLabel="Sin color secundario"
          clearLabel="Quitar secundario"
        />
      </div>
      <Field
        label="Observaciones internas"
        htmlFor="notes"
        className="sm:col-span-2"
      >
        <Textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={club?.notes ?? ""}
        />
      </Field>
    </div>
  );
}
