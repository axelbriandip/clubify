import { notFound, redirect } from "next/navigation";
import { getPublicClubBySlug } from "@/lib/public-club";
import { isSectionVisible } from "@/lib/public-helpers";

export default async function PublicClubRootRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const club = await getPublicClubBySlug(slug);
  if (!club) notFound();

  if (isSectionVisible(club, "quienes_somos")) {
    redirect(`/${slug}/club/quienes-somos`);
  }
  if (isSectionVisible(club, "historia")) {
    redirect(`/${slug}/club/historia`);
  }
  if (isSectionVisible(club, "contacto")) {
    redirect(`/${slug}/club/contacto`);
  }
  notFound();
}
