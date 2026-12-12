"use client";

import { Analytics } from "@vercel/analytics/next";

/** Cookie-less page-view counts. Query strings (ticket numbers) are stripped before sending. */
export function SiteAnalytics() {
  return <Analytics beforeSend={(e) => ({ ...e, url: e.url.split("?")[0]!.split("#")[0]! })} />;
}
