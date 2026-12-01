import { privatePage } from "@/lib/seo";

// The sign-in page is a client component, so its metadata lives here. Kept out of search results.
export const metadata = privatePage("Admin sign in");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
