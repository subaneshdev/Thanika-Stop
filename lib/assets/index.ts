import manifest from "@/public/assets-manifest.json";

export type AssetEntry = {
  /** Public URL of the best format (webp/avif chosen by next/image from `src`). */
  src: string;
  width: number;
  height: number;
  alt_ta?: string;
  alt_en?: string;
  transparent?: boolean;
  ai_generated: boolean;
  placeholder: boolean;
  source?: string;
  date?: string;
};

const entries = manifest as Record<string, AssetEntry>;

/**
 * Looks up an image by its logical name (e.g. "hero/hero-main", "kolathur/retteri-lake").
 * Returns null when the file hasn't been added yet so callers render <PhotoPlaceholder />.
 */
export function getAsset(name: string): AssetEntry | null {
  return entries[name] ?? null;
}
