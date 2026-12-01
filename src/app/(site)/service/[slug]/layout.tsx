import type { Metadata } from "next";
import { SERVICE_SEO, pageMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICE_SEO[slug];
  if (!s) return { title: "Service not found", robots: { index: false, follow: false } };
  return pageMetadata({ title: `${s.name} in Perth & Online`, description: s.description, path: `/service/${slug}`, image: s.image });
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
