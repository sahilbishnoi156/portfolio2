"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useMediaQuery, useReducedMotionPreference } from "@/hooks/useMediaQuery";
import type { Project } from "@/types/portfolio";
import { ExternalLinkIcon, jumpToSkill } from "./ProjectIcons";
import { ProjectPreviewArt } from "./ProjectPreviewArt";
import { MiddleDotIcon } from "../icons/InterfaceIcons";

function ProjectDialogSpinner() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading project details"
      className="fixed inset-0 z-50 grid place-content-center bg-black/80 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/20 bg-[#0d0d0d] px-7 py-6">
        <span
          aria-hidden="true"
          className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white motion-reduce:animate-none"
        />
        <span className="text-[.72rem] uppercase tracking-[.16em] text-[#ccc]">
          Loading project…
        </span>
      </div>
    </div>
  );
}

const LazyProjectDetailDialog = dynamic(
  () => import("./ProjectDetailDialog").then((m) => m.ProjectDetailDialog),
  {
    ssr: false,
    loading: () => <ProjectDialogSpinner />,
  },
);

function InteractiveProjectCard({
  project,
  index,
  canHover,
  isReduced,
  onOpen,
}: {
  project: Project;
  index: number;
  canHover: boolean;
  isReduced: boolean;
  onOpen: (index: number, trigger: HTMLButtonElement | null) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);
  const rotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const shiftX = useTransform(smoothX, [0, 1], [-6, 6]);
  const shiftY = useTransform(smoothY, [0, 1], [-6, 6]);
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${spotX}% ${spotY}%, rgba(255,255,255,0.16), transparent 72%)`;

  const enableTilt = canHover && !isReduced;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || event.pointerType !== "mouse" || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    mouseX.set(nx);
    mouseY.set(ny);
    spotX.set(nx * 100);
    spotY.set(ny * 100);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    spotX.set(50);
    spotY.set(50);
  };

  return (
    <article className="group flex flex-col gap-3 hover:bg-gray-500/10 rounded-2xl p-3 transition duration-300">
      {/* Interactive 16:9 visual with enlarged skill chips overlaid cleanly at the bottom */}
      <motion.div
        ref={frameRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          enableTilt
            ? {
                rotateX,
                rotateY,
                transformPerspective: 800,
              }
            : undefined
        }
        className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#111] will-change-transform"
      >
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-label={`Open ${project.name} details`}
          onClick={() => onOpen(index, triggerRef.current)}
          className="block h-full w-full cursor-pointer border-0 bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
        >
          <motion.div
            style={enableTilt ? { x: shiftX, y: shiftY } : undefined}
            className="relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
          >
            <ProjectPreviewArt
              project={project}
              sizes="(max-width: 40rem) 92vw, (max-width: 64rem) 46vw, 30vw"
            />
          </motion.div>

          {enableTilt && (
            <motion.div
              aria-hidden="true"
              style={{ background: spotlight }}
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />

          <div className="pointer-events-none absolute left-3 top-3 text-[.66rem] uppercase tracking-[.14em]">
            <span className="rounded-full bg-black/75 px-2.5 py-0.5 text-[#ccc] backdrop-blur-xs">
              {project.number}
            </span>
          </div>
        </button>

        {/* Skill chips positioned over the interactive image (sibling to button to avoid nested buttons) */}
        <ul
          aria-label={`${project.name} skills`}
          className="pointer-events-none absolute inset-x-3 bottom-3 z-10 m-0 flex list-none flex-wrap gap-2 p-0"
        >
          {project.technologies.map((tech) => (
            <li key={tech.name} className="pointer-events-auto">
              <button
                type="button"
                onClick={() => jumpToSkill(tech.skill)}
                title={`View and pin ${tech.skill} in Tools section`}
                className="inline-flex cursor-pointer items-center rounded-full border border-white/25 bg-black/75 px-3 py-1 text-[.72rem] uppercase tracking-[.08em] text-[#e5e5e5] backdrop-blur-xs transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                {tech.name}
              </button>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* Title on the left + link buttons on the right side of title */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => onOpen(index, event.currentTarget)}
          className="flex flex-wrap items-center gap-2 cursor-pointer rounded-lg border-0 bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 "
        >
          <h3 className="m-0 text-[clamp(1.05rem,1.35vw,1.28rem)] font-semibold tracking-[-.03em] text-white transition-colors group-hover:text-white">
            {project.name}
          </h3>
          <MiddleDotIcon strokeWidth="3" className="size-3 text-[#b3b3b3] mt-0.5" />
          <span className="block text-[.66rem] uppercase tracking-[.08em] text-[#8a8a8a] mt-0.5">
            {project.type}
          </span>
        </button>

        <ul
          aria-label={`${project.name} links`}
          className="m-0 flex list-none flex-wrap items-center gap-2 p-0"
        >
          {project.links.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.name} ${link.label} (opens in a new tab)`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/6 px-2.5 py-1.5 text-[0.65rem]  uppercase tracking-[.12em] text-white no-underline transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                <span>{link.label}</span>
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function ProjectsInteractiveGrid({
  projects,
}: {
  projects: readonly Project[];
}) {
  const prefersReduced = useReducedMotionPreference();
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleOpen = (index: number, trigger: HTMLButtonElement | null) => {
    lastTriggerRef.current = trigger;
    setSelectedIndex(index);
  };

  const handleClose = () => {
    setSelectedIndex(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8">
        {projects.map((project, index) => (
          <InteractiveProjectCard
            key={project.name}
            project={project}
            index={index}
            canHover={canHover}
            isReduced={prefersReduced}
            onOpen={handleOpen}
          />
        ))}
      </div>

      <AnimatePresence>
        {selectedIndex !== null && (
          <LazyProjectDetailDialog
            key="project-detail-dialog"
            projects={projects}
            activeIndex={selectedIndex}
            onClose={handleClose}
            onSelectIndex={setSelectedIndex}
          />
        )}
      </AnimatePresence>
    </>
  );
}
