import type { CorticoIframeEmbed } from "@/types/cortico";

/******************************************
 *
 * cortico
 * - Cortico API helper utilities.
 *
 ******************************************/

/**
 * Encode iframe embed url for Cortico
 */
export function encodeLvnEmbedUrl(
  highlightId: string,
  options: CorticoIframeEmbed.Options,
  uid: string,
): string {
  const DEVELOPMENT_BASE_URL = "https://origin-embed.lvn.dev";
  const PRODUCTION_BASE_URL = "https://embed.lvn.org";
  const srcBase =
    options?.src ?? (options?.environment === "dev" ? DEVELOPMENT_BASE_URL : PRODUCTION_BASE_URL);
  const queryParams: string[] = [`hid=${highlightId}`];

  if (options?.type === "minimal") queryParams.push("type=minimal");
  if (options?.fontSize) queryParams.push(`fsz=${encodeURIComponent(options.fontSize)}`);
  if (options?.fontWeight) queryParams.push(`fwt=${encodeURIComponent(options.fontWeight)}`);
  if (options?.fontFamily) queryParams.push(`ffm=${encodeURIComponent(options.fontFamily)}`);
  if (options?.italics) queryParams.push(`ital=${encodeURIComponent(options.italics)}`);
  if (options?.highlightColor)
    queryParams.push(`hic=${encodeURIComponent(options.highlightColor)}`);
  if (options?.textColor) queryParams.push(`txc=${encodeURIComponent(options.textColor)}`);
  if (options?.backgroundColor)
    queryParams.push(`bgc=${encodeURIComponent(options.backgroundColor)}`);
  if (options?.scrolling) queryParams.push(`scroll=${encodeURIComponent(options.scrolling)}`);
  if (options?.secret) queryParams.push(`secret=${encodeURIComponent(options.secret)}`);
  if (options?.audioControls) queryParams.push(`act=${encodeURIComponent(options.audioControls)}`);
  // UID Prevents issues with duplicate iframes
  // https://github.com/embedly/player.js?tab=readme-ov-file#events
  if (uid) queryParams.push(`uid=${encodeURIComponent(uid)}`);
  return `${srcBase}/?${queryParams.join("&")}`;
}
