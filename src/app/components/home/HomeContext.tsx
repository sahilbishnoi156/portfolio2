"use client";

import { createContext, useContext } from "react";

const noop = () => {};

export const HeroReadinessContext = createContext<() => void>(noop);
export const ScrollToTopContext = createContext<() => void>(() => {
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

export function useHeroReadySignal() {
  return useContext(HeroReadinessContext);
}

export function useScrollToTop() {
  return useContext(ScrollToTopContext);
}
