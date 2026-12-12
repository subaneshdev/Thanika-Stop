/** Category list (mirrors supabase/seed.sql; the database is the source of truth at runtime). */
export const CATEGORIES = [
  { slug: "water", ta: "குடிநீர்", en: "Drinking water", slaHours: 72 },
  { slug: "drainage", ta: "கழிவுநீர் / வடிகால்", en: "Drainage & sewage", slaHours: 72 },
  { slug: "waterlogging", ta: "மழைநீர் தேக்கம்", en: "Waterlogging", slaHours: 24 },
  { slug: "roads", ta: "சாலை & பள்ளங்கள்", en: "Roads & potholes", slaHours: 168 },
  { slug: "streetlights", ta: "தெருவிளக்கு", en: "Streetlights", slaHours: 72 },
  { slug: "garbage", ta: "குப்பை & தூய்மை", en: "Garbage & cleanliness", slaHours: 48 },
  { slug: "electricity", ta: "மின்சாரம்", en: "Electricity", slaHours: 48 },
  { slug: "ration", ta: "ரேஷன் / பொது விநியோகம்", en: "Ration / PDS", slaHours: 168 },
  { slug: "welfare", ta: "ஓய்வூதியம் & சான்றிதழ்கள்", en: "Pensions & certificates", slaHours: 336 },
  { slug: "education", ta: "கல்வி", en: "Education", slaHours: 336 },
  { slug: "health", ta: "மருத்துவம்", en: "Health", slaHours: 72 },
  { slug: "safety", ta: "பொது பாதுகாப்பு", en: "Public safety", slaHours: 48 },
  { slug: "other", ta: "மற்றவை", en: "Other", slaHours: 168 },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const GRIEVANCE_STATUSES = [
  "received",
  "assigned",
  "in_progress",
  "resolved",
  "closed",
  "rejected",
] as const;
export type GrievanceStatus = (typeof GRIEVANCE_STATUSES)[number];
