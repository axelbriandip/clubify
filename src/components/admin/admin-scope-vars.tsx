"use client";

import { useEffect } from "react";

export function AdminScopeVars({
  className,
  vars,
}: {
  className: string;
  vars?: Record<string, string>;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(className);

    const appliedKeys: string[] = [];
    if (vars) {
      for (const [key, value] of Object.entries(vars)) {
        root.style.setProperty(key, value);
        appliedKeys.push(key);
      }
    }

    return () => {
      root.classList.remove(className);
      for (const key of appliedKeys) {
        root.style.removeProperty(key);
      }
    };
  }, [className, vars]);

  return null;
}
