import { pageMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here.
export const metadata = pageMetadata({
  title: "About Us & Our Founder",
  description: "Meet AlcheMetanoia and founder Chacko (James) Vadayil Varkey, PACFA-credentialed clinical psychotherapist and accredited family dispute resolution practitioner.",
  path: "/about",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
