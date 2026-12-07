import Image from "next/image";
import type { Project } from "@/types/portfolio";

function FallbackArt({ project }: { project: Project }) {
  switch (project.number) {
    case "01":
      // Recursive split-tree tiling workspace wireframe
      return (
        <div
          aria-hidden="true"
          className="grid h-full w-full grid-cols-[36%_1fr] gap-2 p-3 sm:p-4"
        >
          <div className="flex flex-col gap-2">
            <div className="h-3/5 rounded-lg border border-white/22 bg-white/[.05]" />
            <div className="h-2/5 rounded-lg border border-white/14 bg-white/[.02]" />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex h-7 items-center gap-1.5 rounded-lg border border-white/16 px-2.5">
              <span className="h-2 w-10 rounded-full bg-white/35" />
              <span className="h-2 w-6 rounded-full bg-white/18" />
              <span className="ml-auto h-2 w-8 rounded-full bg-white/25" />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/20 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.08),transparent_70%)]" />
              <div className="flex flex-col gap-2">
                <div className="flex-1 rounded-lg border border-white/14 bg-white/[.03]" />
                <div className="flex-1 rounded-lg border border-white/24 bg-white/[.06]" />
              </div>
            </div>
          </div>
        </div>
      );
    case "02":
      // CSTR terminal & CLI command graph wireframe
      return (
        <div
          aria-hidden="true"
          className="flex h-full w-full flex-col gap-2 p-3 font-mono text-[.62rem] text-white/55 sm:p-4"
        >
          <div className="flex items-center gap-1.5 border-b border-white/12 pb-2">
            <span className="size-2 rounded-full bg-white/35" />
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
            <span className="ml-2 text-white/45">cstr — cli</span>
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-white/35">$</span>
              <span className="h-2 w-2/3 rounded bg-white/30" />
            </div>
            <div className="h-2 w-4/5 rounded bg-white/12" />
            <div className="h-2 w-1/2 rounded bg-white/16" />
          </div>
          <div className="mt-auto grid grid-cols-3 gap-2 pt-2">
            <div className="h-8 rounded-lg border border-white/18 bg-white/[.04]" />
            <div className="h-8 rounded-lg border border-white/14 bg-white/[.02]" />
            <div className="h-8 rounded-lg border border-white/24 bg-white/[.06]" />
          </div>
        </div>
      );
    case "03":
      // NRI Public School editorial & masonry grid wireframe
      return (
        <div
          aria-hidden="true"
          className="flex h-full w-full flex-col gap-2 p-3 sm:p-4"
        >
          <div className="flex items-center justify-between rounded-lg border border-white/16 px-3 py-1.5">
            <span className="h-2 w-16 rounded bg-white/35" />
            <div className="flex gap-1.5">
              <span className="h-2 w-6 rounded bg-white/20" />
              <span className="h-2 w-6 rounded bg-white/20" />
            </div>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2">
            <div className="col-span-2 rounded-lg border border-white/20 bg-white/[.05] p-2.5">
              <div className="h-2 w-1/2 rounded bg-white/35" />
              <div className="mt-2 h-2 w-3/4 rounded bg-white/15" />
            </div>
            <div className="grid grid-rows-2 gap-2">
              <div className="rounded-lg border border-white/14 bg-white/[.03]" />
              <div className="rounded-lg border border-white/22 bg-white/[.07]" />
            </div>
          </div>
        </div>
      );
    default:
      // Socialise feed & media stream wireframe
      return (
        <div
          aria-hidden="true"
          className="grid h-full w-full grid-cols-[26%_1fr] gap-2.5 p-3 sm:p-4"
        >
          <div className="flex flex-col gap-2 rounded-lg border border-white/14 p-2">
            <div className="h-2.5 w-full rounded bg-white/25" />
            <div className="h-2 w-4/5 rounded bg-white/14" />
            <div className="h-2 w-3/5 rounded bg-white/14" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/22 bg-white/[.06]" />
            <div className="rounded-lg border border-white/16 bg-white/[.03]" />
            <div className="col-span-2 h-8 rounded-lg border border-white/14 bg-white/[.02]" />
          </div>
        </div>
      );
  }
}

export function ProjectPreviewArt({
  project,
  sizes,
}: {
  project: Project;
  sizes: string;
}) {
  if (project.image) {
    return (
      <div className="relative h-full w-full">
        <Image
          src={project.image}
          alt={project.alt ?? `${project.name} preview`}
          fill
          quality={100}
          loading="lazy"
          sizes={sizes}
          className="object-contain bg-white grayscale hover:grayscale-0 transition-all duration-300"
        />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[linear-gradient(150deg,#161616,#0a0a0a)]">
      <FallbackArt project={project} />
    </div>
  );
}
