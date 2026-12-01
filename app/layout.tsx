import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import { SITE_URL, socialLinks } from "@/data/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// 日本語フォントは文字数が多いので先読みせず、表示しながら読み込む
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

const title = "吉川 和之 (Kazuyuki Yoshikawa) - AI Engineer & Researcher";
const description = "吉川和之（Kazuyuki Yoshikawa）の自己紹介ページ。AIエンジニア・研究者。専門は人工知能×脳神経科学。人間とAIが共生する社会の実現を目指しています。所属・活動経験、開発物、実績、資格、発表資料を掲載しています。";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "profile",
    url: SITE_URL,
    title,
    description: "吉川和之（Kazuyuki Yoshikawa）の自己紹介ページ。AIエンジニア・研究者。専門は人工知能×脳神経科学。人間とAIが共生する社会の実現を目指しています。",
    images: ["/images/main.jpg"],
  },
  verification: { google: "6L7QfGZfY4rE1SN71VBw_pYrCcGFIKSHYiJOZsz3cy4" },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "吉川 和之",
  alternateName: ["吉川和之", "Kazuyuki Yoshikawa"],
  url: SITE_URL,
  image: `${SITE_URL}images/main.jpg`,
  jobTitle: "AI Engineer & Researcher",
  knowsAbout: ["Artificial Intelligence", "Neuroscience", "Brain-Machine Interface", "EEG Analysis", "World Models", "AI Agents", "Large Language Models", "RAG", "Quantum Computing"],
  sameAs: socialLinks.map(link => link.href),
};

// 同じセッションの 2 回目以降は、描画前に起動演出を隠してちらつきを防ぐ
const bootFlagScript = "try{if(sessionStorage.getItem('neural-booted')==='1')document.documentElement.dataset.booted='1'}catch(e){}";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${inter.variable} ${notoSansJp.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootFlagScript }} />
        {/* JavaScript が無効だと起動演出が消えないので最初から出さない */}
        <noscript>
          <style>{".boot-screen{display:none}"}</style>
        </noscript>
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        {children}
      </body>
    </html>
  );
}
