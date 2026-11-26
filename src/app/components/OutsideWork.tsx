"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useSpring,
    useTransform,
    useVelocity,
} from "motion/react";

type Activity = {
    title: string;
    alt: string;
    image?: string; // e.g. "/outside/guitar.jpg" in /public. Leave undefined for the placeholder.
    note?: string; // optional small caption beside the title
};

const ACTIVITIES: Activity[] = [
    { title: "Guitar", alt: "Sahil playing guitar" },
    { title: "Skateboarding", alt: "Sahil skateboarding" },
    { title: "Electronics", alt: "Sahil working on electronics" },
    { title: "Running", alt: "Sahil running" },
    { title: "Research", alt: "Sahil doing research" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function Photo({ activity, className = "", eager = false }: { activity: Activity; className?: string, eager?: boolean }) {
    return (
        <div className={`relative overflow-hidden border border-white/16 bg-[#0b0b0b] ${className}`}>
            {activity.image ? (
                <Image
                    src={activity.image}
                    alt={activity.alt}
                    loading={eager ? "eager" : undefined}
                    fill
                    sizes="(max-width: 50rem) 90vw, 20rem"
                    className="object-cover grayscale contrast-110"
                />
            ) : (
                <div className="absolute inset-0 grid place-content-center gap-2 bg-[linear-gradient(135deg,#232323,#080808)] text-center">
                    <span className="text-[clamp(1.2rem,2.4vw,2rem)] font-semibold uppercase tracking-[-.04em] text-white/70">
                        {activity.title}
                    </span>
                    <span className="text-[.5rem] uppercase tracking-[.16em] text-white/35">Photo coming soon</span>
                </div>
            )}
        </div>
    );
}

export default function OutsideWork({ reduced }: { reduced: boolean }) {
    const [hovered, setHovered] = useState<number | null>(null);
    const [kbIndex, setKbIndex] = useState<number | null>(null);
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [canHover, setCanHover] = useState(false);
    const listRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
        const update = () => setCanHover(mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);

    // Cursor position relative to the list, smoothed with springs, tilt from velocity.
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.4 });
    const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.4 });
    const tilt = useSpring(useTransform(useVelocity(x), [-1800, 1800], [-9, 9], { clamp: true }), {
        stiffness: 200,
        damping: 18,
    });

    const place = (e: React.PointerEvent, jump: boolean) => {
        if (e.pointerType !== "mouse" || !listRef.current) return;
        const r = listRef.current.getBoundingClientRect();
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        x.set(px);
        y.set(py);
        if (jump) {
            sx.jump(px);
            sy.jump(py);
        }
    };

    // Hover-capable devices: the follower photo. Touch and keyboard: an inline photo under the row.
    const inlineIndex = canHover ? kbIndex : openIndex;
    const focusIndex = canHover ? (hovered ?? kbIndex) : openIndex;

    return (
        <section className="min-h-[100svh] overflow-x-clip bg-black px-[clamp(1.25rem,4vw,4rem)] py-[clamp(6rem,13vw,11rem)] max-[36rem]:py-[5.5rem]">
            <div
                className="grid grid-cols-[clamp(3rem,6vw,5rem)_1fr] border-b border-white/16 pb-6 text-[.65rem] uppercase tracking-[.16em]"
                data-reveal
            >
                <span>04</span>
                <span>Outside work</span>
            </div>

            <h2 className="sr-only">Outside work</h2>

            <ul
                ref={listRef}
                className="relative m-0 list-none p-0 pt-[clamp(2.5rem,6vw,5rem)]"
                onPointerEnter={(e) => place(e, true)}
                onPointerMove={(e) => place(e, false)}
                onPointerLeave={() => setHovered(null)}
            >
                {ACTIVITIES.map((a, i) => {
                    const isActive = focusIndex === i;
                    const dimmed = focusIndex !== null && !isActive;

                    return (
                        <li key={a.title} data-reveal>
                            <button
                                type="button"
                                aria-expanded={inlineIndex === i}
                                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setKbIndex(i)}
                                onBlur={() => setKbIndex(null)}
                                onClick={() => !canHover && setOpenIndex(openIndex === i ? null : i)}
                                className={`flex w-full items-baseline gap-[clamp(.75rem,2vw,2rem)] border-0 border-b border-white/16 bg-transparent py-[clamp(.7rem,1.5vw,1.2rem)] text-left uppercase leading-none transition-[padding,color] duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${isActive ? "pl-[2.5vw] text-white" : dimmed ? "text-[#444]" : "text-white"
                                    }`}
                            >
                                <span className="w-[clamp(1.6rem,3vw,2.6rem)] shrink-0 text-[.65rem] tracking-[.16em] opacity-60">
                                    {String(i + 1).padStart(2, "0")}
                                </span>
                                <span className="text-[clamp(2.6rem,7.5vw,7rem)] tracking-[-.07em] max-[36rem]:text-[clamp(1.8rem,10vw,3rem)]">
                                    {a.title}
                                </span>
                                {a.note && (
                                    <span className="hidden text-[.6rem] tracking-[.16em] opacity-60 min-[50rem]:inline">{a.note}</span>
                                )}
                                <sup className="ml-auto text-[.75rem] tracking-normal">↗</sup>
                            </button>

                            <AnimatePresence initial={false}>
                                {inlineIndex === i && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
                                        className="overflow-hidden"
                                    >
                                        <div className="py-5">
                                            <Photo activity={a} className="aspect-[16/10] w-full max-w-md" />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </li>
                    );
                })}

                {/* Cursor-following photo (hover-capable devices only) */}
                {canHover && (
                    <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 z-20"
                        style={{
                            x: reduced ? x : sx,
                            y: reduced ? y : sy,
                            rotate: reduced ? 0 : tilt,
                            originX: 0,
                            originY: 0,
                        }}
                    >
                        <div className="-translate-x-1/2 -translate-y-1/2">
                            <motion.div
                                className="relative aspect-[4/5] w-[clamp(11rem,20vw,19rem)]"
                                initial={false}
                                animate={{ opacity: hovered !== null ? 1 : 0, scale: hovered !== null ? 1 : 0.9 }}
                                transition={{ duration: reduced ? 0 : 0.15, ease: "easeOut" }}
                            >
                                {ACTIVITIES.map((a, i) => (
                                    <div key={a.title} className="absolute inset-0" style={{ opacity: hovered === i ? 1 : 0 }}>
                                        <Photo activity={a} eager className="h-full w-full" />
                                    </div>
                                ))}
                            </motion.div>
                        </div>
                    </motion.div>
                )}
            </ul>
        </section>
    );
}