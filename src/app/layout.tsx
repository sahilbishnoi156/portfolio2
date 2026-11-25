import type { Metadata } from "next";
import "./globals.css";
import LineCursor from "./components/LineCursor";
import { MusicProvider } from "./components/MusicExperience";

export const metadata: Metadata = {
  title: "Sahil Poonia — Full-stack Developer",
  description:
    "Sahil Poonia is a full-stack developer based in India, working with JavaScript, TypeScript, React, Next.js, and Node.js.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full scroll-auto bg-black antialiased">
      <body className="m-0 flex min-h-full flex-col overflow-x-hidden bg-black font-[Arial,Helvetica,sans-serif] text-white selection:bg-white selection:text-black">
        <MusicProvider>
          {children}
          <LineCursor />
        </MusicProvider>
      </body>
    </html>
  );
}
