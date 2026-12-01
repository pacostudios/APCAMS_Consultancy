import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/lib/seo";

/** /robots.txt: public pages may be crawled; admin, staff, account and sign-in pages may not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/staff", "/account", "/api/", "/checkout", "/login", "/register", "/forgot-password", "/reset-password"],
    },
    sitemap: `${publicSiteUrl()}/sitemap.xml`,
  };
}
