import { pageMetadata } from "@/lib/seo";

// The page is a client component, so its metadata lives here.
export const metadata = pageMetadata({
  title: "Contact Us",
  description: "Contact AlcheMetanoia at 42 Mosaic Street East, Shelley WA 6148. Call, WhatsApp or email us to book a consultation or ask a question.",
  path: "/contact_us",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
