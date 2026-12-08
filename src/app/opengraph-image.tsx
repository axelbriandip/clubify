import {
  GREX_OG_ALT,
  GREX_OG_SIZE,
  renderGrexOgImage,
} from "@/lib/grex-og";

export const alt = GREX_OG_ALT;
export const size = GREX_OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return renderGrexOgImage();
}
