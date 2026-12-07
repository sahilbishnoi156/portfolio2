import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import {
  RSS_FEED_ALTERNATES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/data/site";
import { HomeExperience } from "./components/home/HomeExperience";
import { HeroSection } from "./components/hero/HeroSection";
import { AboutSection } from "./components/about/AboutSection";
import { ProjectsSection } from "./components/projects/ProjectsSection";
import { StackSection } from "./components/stack/StackSection";
import OutsideWork from "./components/outside-work/OutsideWork";
import ContactSection from "./components/contact/ContactSection";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: SITE_URL,
    types: RSS_FEED_ALTERNATES,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: "@sahilbishnoi__",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function Page() {
  const hasPortraitPhoto = existsSync(
    join(process.cwd(), "public", "about-photo.jpg"),
  );

  return (
    <HomeExperience>
      <HeroSection />
      <AboutSection hasPhoto={hasPortraitPhoto} />
      <ProjectsSection />
      <StackSection />
      <OutsideWork />
      <ContactSection />
    </HomeExperience>
  );
}
