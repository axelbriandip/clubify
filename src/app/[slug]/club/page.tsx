import { redirect } from "next/navigation";

export default async function PublicClubRootRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/${slug}/club/quienes-somos`);
}
