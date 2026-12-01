import { pageMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here.
export const metadata = pageMetadata({
  title: "Our Services",
  description: "Psychotherapy, counselling, meditation, personal growth, addiction recovery, healing and family dispute resolution in Perth WA and online.",
  path: "/service",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
