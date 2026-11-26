"use client";

import { useCallback, useSyncExternalStore } from "react";

type ReactionKey = "claps" | "fire" | "mindBlown";
type ReactionCounts = Record<ReactionKey, number>;

const INITIAL_COUNTS: ReactionCounts = {
  claps: 0,
  fire: 0,
  mindBlown: 0,
};

const REACTIONS: readonly { key: ReactionKey; emoji: string; label: string }[] = [
  { key: "claps", emoji: "👏", label: "Claps" },
  { key: "fire", emoji: "🔥", label: "Fire" },
  { key: "mindBlown", emoji: "🤯", label: "Mind-Blown" },
];

const cache = new Map<string, { raw: string | null; parsed: ReactionCounts }>();

function readSnapshot(storageKey: string): ReactionCounts {
  if (typeof window === "undefined") return INITIAL_COUNTS;
  try {
    const raw = localStorage.getItem(storageKey);
    const cached = cache.get(storageKey);
    if (cached && cached.raw === raw) return cached.parsed;

    if (!raw) {
      cache.set(storageKey, { raw: null, parsed: INITIAL_COUNTS });
      return INITIAL_COUNTS;
    }

    const data = JSON.parse(raw) as Partial<ReactionCounts>;
    const parsed: ReactionCounts = {
      claps: Number(data.claps) || 0,
      fire: Number(data.fire) || 0,
      mindBlown: Number(data.mindBlown) || 0,
    };
    cache.set(storageKey, { raw, parsed });
    return parsed;
  } catch {
    return INITIAL_COUNTS;
  }
}

export function ArticleReactions({ slug }: { slug: string }) {
  const storageKey = `article-reactions:${slug}`;

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const eventName = `reaction-update:${storageKey}`;
      window.addEventListener("storage", onStoreChange);
      window.addEventListener(eventName, onStoreChange);
      return () => {
        window.removeEventListener("storage", onStoreChange);
        window.removeEventListener(eventName, onStoreChange);
      };
    },
    [storageKey],
  );

  const counts = useSyncExternalStore(
    subscribe,
    () => readSnapshot(storageKey),
    () => INITIAL_COUNTS,
  );

  const increment = (key: ReactionKey) => {
    const current = readSnapshot(storageKey);
    const next: ReactionCounts = { ...current, [key]: current[key] + 1 };
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(`reaction-update:${storageKey}`));
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <section
      aria-label="Article reactions"
      className="my-12 border border-white/16 bg-[#080808] p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="m-0 text-[.62rem] uppercase tracking-[.16em] text-[#8a8a8a]">
            Reactions
          </p>
          <p className="m-0 mt-1 text-sm text-[#aaa]">
            Find this breakdown useful? Leave a signal.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {REACTIONS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => increment(item.key)}
              aria-label={`${item.label}: ${counts[item.key]}`}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 border border-white/20 bg-black px-4 py-2 text-xs uppercase tracking-[.14em] text-white transition-colors hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <span aria-hidden="true">{item.emoji}</span>
              <span>{item.label}</span>
              <span className="font-mono text-[#aaa]">{counts[item.key]}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
