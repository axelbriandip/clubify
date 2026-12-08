"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuthoritiesManager } from "@/components/admin-club/authorities-manager";
import { AboutBlocksManager } from "@/components/admin-club/about-blocks-manager";
import { HistoryManager } from "@/components/admin-club/history-manager";
import { ContactForm } from "@/components/admin-club/contact-form";
import { useAdminClubLocale } from "@/components/admin-club/admin-club-locale-context";
import {
  normalizeClubTab,
  type ClubTabKey,
} from "@/lib/club-tabs";
import { getAdminClubCopy } from "@/lib/i18n/admin-club";
import type {
  ClubAboutBlock,
  ClubAuthority,
  ClubContact,
  ClubHistoryMilestone,
} from "@/lib/clubs";

export function ClubTabs({
  clubId,
  initialTab,
  authorities,
  aboutBlocks,
  milestones,
  historyLimit,
  contact,
}: {
  clubId: string;
  initialTab: ClubTabKey;
  authorities: ClubAuthority[];
  aboutBlocks: ClubAboutBlock[];
  milestones: ClubHistoryMilestone[];
  historyLimit: number | null;
  contact: ClubContact | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const adminLocale = useAdminClubLocale();
  const copy = getAdminClubCopy(adminLocale);

  const currentTab = normalizeClubTab(searchParams.get("tab") ?? initialTab);

  function onTabChange(next: string) {
    const valid = normalizeClubTab(next);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", valid);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <Tabs value={currentTab} onValueChange={onTabChange} className="space-y-5">
      <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:inline-flex sm:w-fit">
        <TabsTrigger value="autoridades" className="min-h-10 sm:min-h-8">
          {copy.clubModule.tabs.authorities}
        </TabsTrigger>
        <TabsTrigger value="quienes-somos" className="min-h-10 sm:min-h-8">
          {copy.clubModule.tabs.about}
        </TabsTrigger>
        <TabsTrigger value="historia" className="min-h-10 sm:min-h-8">
          {copy.clubModule.tabs.history}
        </TabsTrigger>
        <TabsTrigger value="contacto" className="min-h-10 sm:min-h-8">
          {copy.clubModule.tabs.contact}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="autoridades">
        <AuthoritiesManager clubId={clubId} authorities={authorities} />
      </TabsContent>

      <TabsContent value="quienes-somos">
        <AboutBlocksManager clubId={clubId} blocks={aboutBlocks} />
      </TabsContent>

      <TabsContent value="historia">
        <HistoryManager
          clubId={clubId}
          milestones={milestones}
          limit={historyLimit}
        />
      </TabsContent>

      <TabsContent value="contacto">
        <ContactForm clubId={clubId} contact={contact} />
      </TabsContent>
    </Tabs>
  );
}
