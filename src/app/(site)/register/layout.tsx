import { privatePage } from "@/lib/seo";

// Sign-in pages stay out of search results.
export const metadata = privatePage("Create an account");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
