"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PaymentDialog,
  type ClubOption,
} from "@/components/superadmin/payment-dialog";

export function NewPaymentButton({
  clubs,
  fixedClubId,
}: {
  clubs: ClubOption[];
  fixedClubId?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus />
        Registrar pago
      </Button>
      {open && (
        <PaymentDialog
          open
          onOpenChange={setOpen}
          clubs={clubs}
          fixedClubId={fixedClubId}
        />
      )}
    </>
  );
}
