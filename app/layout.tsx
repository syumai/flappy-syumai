import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "flappy-syumai.example.com";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  const url = `${protocol}://${host}`;
  const title = "Flappy syumai | シュウマイを飛ばそう";
  const description = "シュウマイを飛ばして、土管のすき間を抜けるミニゲーム。ハイスコアをランキングに登録しよう。";
  return {
    title,
    description,
    icons: { icon: [{ url: "/favicon.png", type: "image/png" }] },
    openGraph: { title, description, type: "website", url, images: [{ url: `${url}/og.png`, width: 1795, height: 909, alt: "Flappy syumai" }] },
    twitter: { card: "summary_large_image", title, description, images: [`${url}/og.png`] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ja"><body>{children}</body></html>;
}
