import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { SupabaseProvider } from "@/lib/supabase";
import { Header } from "@/components/header";
import { Access } from "@/components/access";
import { Workspace } from "@/components/workspace";
import site from "@/site.json";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: site.theme,
  viewportFit: "cover",
};
export const metadata: Metadata = {
  title: { default: site.name, template: "%s | " + site.name },
  description: site.description,
  applicationName: site.name,
  appleWebApp: { capable: true, title: site.name, statusBarStyle: "default" },
  icons: { icon: "/icons/icon.svg?v=2", apple: "/icons/apple.png?v=2" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection();
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (
    Boolean(url) !== Boolean(key) ||
    (key && !key.startsWith("sb_publishable_"))
  ) {
    throw new Error(
      "Configure a URL e a chave pública sb_publishable_ do Supabase.",
    );
  }
  const palette = {
    "--base": site.background,
    "--accent": site.accent,
    "--theme": site.theme,
  };
  return (
    <html
      lang="pt-BR"
      className="h-full antialiased"
      style={palette as React.CSSProperties}
    >
      <body className="flex min-h-full flex-col">
        <SupabaseProvider url={url} publishableKey={key}>
          <Access
            google={
              process.env.SUPABASE_GOOGLE_ENABLED !== "false" && url && key
                ? { url, key }
                : undefined
            }
          >
            <Workspace>
              <Header />
              <main className="page mx-auto w-full max-w-[1120px]">
                {children}
              </main>
            </Workspace>
          </Access>
        </SupabaseProvider>
      </body>
    </html>
  );
}
