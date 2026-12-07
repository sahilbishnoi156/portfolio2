"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import type { Project } from "@/types/portfolio";
import { ExternalLinkIcon, jumpToSkill } from "./ProjectIcons";
import { ProjectPreviewArt } from "./ProjectPreviewArt";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "../icons/InterfaceIcons";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProjectDetailDialog({
  projects,
  activeIndex,
  onClose,
  onSelectIndex,
}: {
  projects: readonly Project[];
  activeIndex: number;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
}) {
  const prefersReduced = useReducedMotionPreference();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const project = projects[activeIndex];
  const total = projects.length;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        onSelectIndex((activeIndex + 1) % total);
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onSelectIndex((activeIndex - 1 + total) % total);
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeEl = document.activeElement;

        if (event.shiftKey) {
          if (activeEl === first || !dialogRef.current.contains(activeEl)) {
            event.preventDefault();
            last.focus();
          }
        } else if (activeEl === last || !dialogRef.current.contains(activeEl)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, onClose, onSelectIndex, total]);

  if (!project) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.2, ease: "easeOut" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        aria-describedby="project-dialog-type"
        initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: prefersReduced ? 0 : 0.28, ease: EASE }}
        className="flex max-h-[90svh] w-full max-w-[min(94vw,72rem)] flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#0b0b0b] shadow-2xl sm:rounded-3xl"
      >
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/14 bg-[#111] px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3 text-[.72rem] uppercase tracking-[.14em] text-[#aaa]">
            <span className="text-white">{project.number}</span>
            <span aria-hidden="true" className="text-white/25">
              /
            </span>
            <span>{String(total).padStart(2, "0")}</span>
            {project.year && (
              <>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span>{project.year}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectIndex((activeIndex - 1 + total) % total)}
              aria-label="Previous project"
              className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-white/16 bg-black px-2.5 text-[.68rem] uppercase tracking-[.12em] text-[#ccc] transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <ArrowLeftIcon className="size-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex((activeIndex + 1) % total)}
              aria-label="Next project"
              className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-white/16 bg-black px-2.5 text-[.68rem] uppercase tracking-[.12em] text-[#ccc] transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              Next
              <ArrowRightIcon className="size-3.5" />
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details dialog"
              className="ml-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-black text-sm text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        {/* Scrollable content body */}
        <div className="overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-8">
            {/* Large preview canvas */}
            <div className="flex flex-col gap-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/16 bg-[#111]">
                <ProjectPreviewArt
                  project={project}
                  sizes="(max-width: 64rem) 90vw, 48vw"
                />
              </div>
              <p className="m-0 hidden text-[.68rem] uppercase tracking-[.12em] text-[#777] sm:block">
                Keyboard: Left / Right switch projects · Esc closes
              </p>
            </div>

            {/* Project details, highlights, tech links & links */}
            <div className="flex flex-col justify-between gap-5">
              <div>
                <p
                  id="project-dialog-type"
                  className="m-0 text-[.72rem] uppercase tracking-[.16em] text-[#999]"
                >
                  {project.type}
                </p>
                <h3
                  id="project-dialog-title"
                  className="mt-2 mb-0 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.02] font-semibold tracking-[-.04em] text-white"
                >
                  {project.name}
                </h3>

                <ul className="mt-5 list-disc space-y-2.5 pl-4 text-sm leading-[1.65] text-[#d4d4d4] sm:text-[.96rem]">
                  {project.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-white/14 pt-4">
                  <p className="m-0 mb-2.5 text-[.68rem] uppercase tracking-[.14em] text-[#8a8a8a]">
                    Stack
                  </p>
                  <ul
                    aria-label={`${project.name} technologies`}
                    className="m-0 flex list-none flex-wrap gap-1.5 p-0"
                  >
                    {project.technologies.map((tech) => (
                      <li key={tech.name}>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            setTimeout(() => jumpToSkill(tech.skill), 60);
                          }}
                          title={`View and pin ${tech.skill} in Tools section`}
                          className="inline-flex cursor-pointer items-center rounded-full border border-white/16 bg-white/[.03] px-3 py-1 text-[.7rem] uppercase tracking-[.1em] text-[#ccc] transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                        >
                          {tech.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <ul
                aria-label={`${project.name} project links`}
                className="m-0 flex list-none flex-wrap gap-2.5 border-t border-white/14 p-0 pt-4"
              >
                {project.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.name} ${link.label} (opens in a new tab)`}
                      className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/25 bg-white px-4 text-[.74rem] font-semibold uppercase tracking-[.14em] text-black no-underline transition-colors hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                    >
                      <span>{link.label}</span>
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
