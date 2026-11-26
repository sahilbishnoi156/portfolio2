export type SocialPlatform = "github" | "linkedin" | "x" | "leetcode";

export interface SocialLink {
  readonly platform: SocialPlatform;
  readonly label: string;
  readonly href: string;
}

export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export interface Project {
  readonly number: string;
  readonly name: string;
  readonly type: string;
  readonly year?: string;
  readonly technologies: readonly string[];
  readonly highlights: readonly string[];
  readonly links: readonly {
    readonly label: "GitHub" | "Live";
    readonly href: string;
  }[];
}

export interface Education {
  readonly degree: string;
  readonly field: string;
  readonly institution: string;
  readonly location: string;
  readonly period: string;
  readonly grade?: string;
}

export interface Experience {
  readonly company: string;
  readonly role: string;
  readonly location: string;
  readonly period: string;
  readonly current?: boolean;
  readonly highlights: readonly string[];
}

export type TechCategory =
  | "All"
  | "Language"
  | "Frontend"
  | "Backend"
  | "Database"
  | "DevOps"
  | "Concepts";

export interface TechTool {
  readonly symbol: string;
  readonly name: string;
  readonly category: Exclude<TechCategory, "All">;
  readonly note: string;
  readonly href?: string;
}

export interface OutsideActivity {
  readonly title: string;
  readonly alt: string;
  readonly image?: string;
  readonly note?: string;
}
