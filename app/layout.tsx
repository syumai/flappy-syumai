import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocale, selectLocale } from "./locale";
import { messages } from "./messages";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "flappy.syum.ai";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const url = `${protocol}://${host}`;
  const locale = selectLocale(requestHeaders.get("accept-language"));
  const { title, description } = messages[locale];
  const image = `${url}/${locale === "ja" ? "og.png" : "og-en.png"}`;
  return {
    title,
    description,
    icons: { icon: [{ url: "/favicon.png", type: "image/png" }] },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      images: [{ url: image, width: 1731, height: 909, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={await getLocale()}>
      <body>{children}</body>
    </html>
  );
}
