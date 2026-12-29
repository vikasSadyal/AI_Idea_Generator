import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// The dashboard and admin pages carry their own "noindex". They aren't blocked here, or search engines couldn't read it.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/"] }, sitemap: `${SITE}/sitemap.xml` };
}
