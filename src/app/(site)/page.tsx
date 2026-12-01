import { getSiteSetting, toTelHref } from "@/lib/site-settings";
import { DEFAULT_DESCRIPTION, businessJsonLd, pageMetadata } from "@/lib/seo";
import HomePage from "./HomePage";

export const metadata = pageMetadata({ description: DEFAULT_DESCRIPTION, path: "/" });

// Re-rendered on each request so a hotline number saved in Dashboard → Settings shows straight away.
export const dynamic = "force-dynamic";

export default function Page() {
  const hotlinePhone = getSiteSetting("suicideHotlinePhone");
  return (
    <>
      {/* "<" escaped so the JSON can't close the script tag. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd()).replace(/</g, "\\u003c") }} />
      <HomePage hotlinePhone={hotlinePhone} hotlineTel={toTelHref(hotlinePhone)} />
    </>
  );
}
