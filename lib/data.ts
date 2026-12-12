import "server-only";
import { cache } from "react";
import { CATEGORIES } from "@/lib/categories";
import { hasSupabase } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type Category = {
  id: number;
  slug: string;
  name_ta: string;
  name_en: string;
  sla_hours: number;
};
export type Area = {
  id: number;
  name_ta: string;
  name_en: string;
  ward_no: string | null;
  lat: number | null;
  lng: number | null;
  verified: boolean;
};
export type CivicContact = {
  id: number;
  name_ta: string;
  name_en: string;
  phone: string;
  notes_ta: string | null;
  notes_en: string | null;
};
export type SiteSettings = {
  monsoon_mode: boolean;
  election_mode: boolean;
  maintenance_mode: boolean;
  leader_title: { ta: string | null; en: string | null; placeholder?: string };
  office_phone: string | null;
  office_whatsapp: string | null;
  office_email: string | null;
  office_address: { ta: string | null; en: string | null };
  office_hours: { ta: string | null; en: string | null };
  office_location: { lat: number; lng: number } | null;
  emergency_helplines: { label_ta: string; label_en: string; phone: string }[];
  social_links: { label: string; url: string }[];
};

const DEFAULT_SETTINGS: SiteSettings = {
  monsoon_mode: false,
  election_mode: false,
  maintenance_mode: false,
  leader_title: {
    ta: "சென்னை வடமேற்கு மாவட்டக் கழகச் செயலாளர், கொளத்தூர் சட்டமன்றத் தொகுதி",
    en: "Chennai North-West District Party Secretary, Kolathur Assembly Constituency",
  },
  office_phone: null,
  office_whatsapp: null,
  office_email: null,
  office_address: { ta: null, en: null },
  office_hours: { ta: null, en: null },
  office_location: null,
  emergency_helplines: [],
  social_links: [],
};

export const getCategories = cache(async (): Promise<Category[]> => {
  if (hasSupabase()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("id, slug, name_ta, name_en, sla_hours")
      .eq("active", true)
      .order("sort");
    if (data?.length) return data;
  }
  return CATEGORIES.map((c, i) => ({
    id: i + 1,
    slug: c.slug,
    name_ta: c.ta,
    name_en: c.en,
    sla_hours: c.slaHours,
  }));
});

export const getAreas = cache(async (): Promise<Area[]> => {
  if (!hasSupabase()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("areas")
    .select("id, name_ta, name_en, ward_no, lat, lng, verified")
    .eq("active", true)
    .order("sort");
  return data ?? [];
});

export const getCivicContacts = cache(async (): Promise<CivicContact[]> => {
  if (!hasSupabase()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("civic_contacts")
    .select("id, name_ta, name_en, phone, notes_ta, notes_en")
    .eq("active", true)
    .order("sort");
  return data ?? [];
});

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!hasSupabase()) return DEFAULT_SETTINGS;
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key, value");
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of data ?? []) merged[row.key] = row.value;
  return merged as SiteSettings;
});

export const getContent = cache(async (): Promise<Record<string, { ta: string; en: string }>> => {
  if (!hasSupabase()) return {};
  const supabase = await createClient();
  const { data } = await supabase.from("site_content").select("key, value_ta, value_en");
  return Object.fromEntries((data ?? []).map((r) => [r.key, { ta: r.value_ta, en: r.value_en }]));
});

export async function getPublicStats() {
  if (!hasSupabase()) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_public_stats");
  return (data ?? null) as PublicStats | null;
}

export type PublicStats = {
  total: number;
  resolved: number;
  median_days: number | null;
  areas: number;
  resolved_this_week: number;
  by_category: { slug: string; name_ta: string; name_en: string; n: number }[];
  by_area: { name_ta: string; name_en: string; n: number }[];
  by_status: { status: string; n: number }[];
  monthly: { month: string; received: number; resolved: number }[];
};

export const pick = (
  locale: string,
  ta: string | null | undefined,
  en: string | null | undefined,
) => (locale === "en" ? en || ta : ta || en) ?? "";

export type Activity = {
  id: string;
  kind: "meeting" | "field_visit" | "welfare" | "event";
  title_ta: string;
  title_en: string | null;
  body_ta: string | null;
  body_en: string | null;
  cover_path: string | null;
  photo_paths: string[];
  happened_on: string;
  demo: boolean;
};

export async function getActivities(limit = 50, kind?: string): Promise<Activity[]> {
  if (!hasSupabase()) return [];
  const supabase = await createClient();
  let q = supabase
    .from("activities")
    .select(
      "id, kind, title_ta, title_en, body_ta, body_en, cover_path, photo_paths, happened_on, demo",
    )
    .eq("published", true)
    .order("happened_on", { ascending: false })
    .limit(limit);
  if (kind) q = q.eq("kind", kind);
  const { data } = await q;
  return (data ?? []) as Activity[];
}

export async function getActivity(id: string): Promise<Activity | null> {
  if (!hasSupabase() || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select(
      "id, kind, title_ta, title_en, body_ta, body_en, cover_path, photo_paths, happened_on, demo",
    )
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();
  return (data as Activity) ?? null;
}

/** Public URL for files in the public-assets bucket. */
export function publicAssetUrl(path: string | null | undefined) {
  if (!path) return null;
  if (/^https?:\/\//.test(path) || path.startsWith("/")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/public-assets/${path}`;
}
