import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SentinelUX | Safer digital spaces begin with you",
  description: "A safety-first cybersecurity learning platform for teams and individuals.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en" suppressHydrationWarning><body suppressHydrationWarning>{children}</body></html>;
}
