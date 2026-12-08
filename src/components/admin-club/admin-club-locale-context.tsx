"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type AppLocale } from "@/lib/i18n/types";

const AdminClubLocaleContext = createContext<AppLocale>(DEFAULT_LOCALE);

export function AdminClubLocaleProvider({
  locale,
  children,
}: {
  locale: AppLocale;
  children: React.ReactNode;
}) {
  return (
    <AdminClubLocaleContext.Provider value={locale}>
      {children}
    </AdminClubLocaleContext.Provider>
  );
}

export function useAdminClubLocale(): AppLocale {
  return useContext(AdminClubLocaleContext);
}
