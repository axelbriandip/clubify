import {
  CLUBIFY_OG_ALT,
  CLUBIFY_OG_SIZE,
  renderClubifyOgImage,
} from "@/lib/clubify-og";

export const alt = CLUBIFY_OG_ALT;
export const size = CLUBIFY_OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return renderClubifyOgImage();
}
