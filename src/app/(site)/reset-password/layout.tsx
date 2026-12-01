import { privatePage } from "@/lib/seo";

// Sign-in pages stay out of search results.
export const metadata = privatePage("Choose a new password");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
