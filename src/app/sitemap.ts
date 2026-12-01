import type { MetadataRoute } from "next";
import { SERVICE_SEO, publicSiteUrl } from "@/lib/seo";

/** /sitemap.xml: every public page, so search engines can find them all. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicSiteUrl();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "monthly") => ({
    url: `${base}${path}`,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "weekly"),
    page("/service", 0.9),
    ...Object.keys(SERVICE_SEO).map((slug) => page(`/service/${slug}`, 0.8)),
    page("/about", 0.7),
    page("/book_appointment", 0.7),
    page("/contact_us", 0.6),
  ];
}
