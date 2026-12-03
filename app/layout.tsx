import type { Metadata, Viewport } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";
import AuthSessionProvider from "@/components/SessionProvider";

export const metadata: Metadata = {
  title: `GSAI EduPortal`,
  description: `School management portal for gsai — admin, teachers, and students`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>){
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "font-sans")}
    >
      <AuthSessionProvider>
        <body className="min-h-full flex flex-col">{children}</body>
      </AuthSessionProvider>
    </html>
  );
}
