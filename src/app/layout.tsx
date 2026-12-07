import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FONT_INLINE_VARS, FONT_VARIABLE_CLASSES } from "./fonts";
import KeyboardControls from "./components/KeyboardControls";
import { MusicProvider } from "./components/MusicExperience";
import { StructuredData } from "./components/StructuredData";
import {
  RSS_FEED_ALTERNATES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/data/site";

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Sahil Poonia",
    "full-stack developer",
    "React developer",
    "Next.js developer",
    "Node.js developer",
    "TypeScript developer",
    "software engineer India",
    "web developer Rajasthan",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    types: RSS_FEED_ALTERNATES,
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      style={FONT_INLINE_VARS}
      className={`h-full scroll-auto bg-black antialiased ${FONT_VARIABLE_CLASSES}`}
    >
      <head><meta name="apple-mobile-web-app-title" content="Sahil Poonia" /></head>
      <body className="m-0 flex min-h-full flex-col overflow-x-hidden bg-black font-sans text-white selection:bg-white selection:text-black">
        {/* Ensure users/tools with JavaScript disabled are never obscured by the intro veil */}
        <noscript>
          <style>{`[data-testid="signature-intro-veil"],[data-testid="sahil-signature"]{display:none!important}`}</style>
        </noscript>
        <StructuredData />
        <MusicProvider>
          {children}
          <KeyboardControls />
        </MusicProvider>
      </body>
    </html>
  );
}
