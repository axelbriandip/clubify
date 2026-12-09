"use client";

import type { ComponentPropsWithoutRef } from "react";
import { trackEvent } from "@/lib/analytics";

type TrackedCtaLinkProps = ComponentPropsWithoutRef<"a"> & {
  eventName: string;
  eventParams?: Record<string, string | number | boolean | undefined>;
};

export function TrackedCtaLink({
  eventName,
  eventParams,
  onClick,
  ...props
}: TrackedCtaLinkProps) {
  return (
    <a
      {...props}
      onClick={(e) => {
        trackEvent(eventName, eventParams);
        onClick?.(e);
      }}
    />
  );
}
