"use client";

import { useEffect, useRef } from "react";
import { usePortfolio } from "@/context/PortfolioData";

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// Builds the sentence only from real data: stats, rank and latest role.
// Each part is [text, highlighted].
function buildParts(stats, experiences) {
    const lc = stats?.leetcode, cf = stats?.codeforces;
    const latest = (experiences || []).find((e) => e.isVisible !== false);
    const parts = [];

    if (lc?.solved) parts.push([`${lc.solved} problems`, true], ["solved.", false]);
    if (cf?.rank) parts.push([cap(cf.rank), true], ["on Codeforces", false]);
    if (lc?.topPercentage) parts.push([cf?.rank ? "and" : "Ranked", false], [`top ${lc.topPercentage}%`, true], ["on LeetCode.", false]);
    else if (cf?.rank) parts[parts.length - 1][0] += ".";
    if (latest) parts.push(["Most recently", false], [latest.title, true], ["at", false], [`${latest.company}.`, true]);
    parts.push(["Now looking for the next", false], ["hard problem.", true]);
    return parts;
}

// Words brighten one after another as the paragraph scrolls through the
// viewport (in the spirit of React Bits' ScrollReveal). Scroll position is
// written to a single CSS variable; CSS works out every word's opacity.
export default function Statement() {
    const { stats, experiences } = usePortfolio();
    const ref = useRef(null);

    const words = [];
    buildParts(stats, experiences).forEach(([text, strong]) =>
        text.split(" ").forEach((w) => words.push({ w, strong }))
    );

    useEffect(() => {
        const el = ref.current;
        if (!el || !document.documentElement.classList.contains("motion")) return;
        el.style.setProperty("--p", "0");
        let frame = 0;
        const update = () => {
            frame = 0;
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight;
            // 0 when the top enters at 85% of the viewport, 1 when the bottom reaches 45%
            const start = vh * 0.85, end = vh * 0.45;
            const p = (start - r.top) / (start - end + r.height);
            el.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            cancelAnimationFrame(frame);
        };
    }, [words.length]);

    if (words.length < 6) return null;

    return (
        <section aria-label="In short" className="mt-28 sm:mt-36">
            <p
                ref={ref}
                className="statement text-pretty text-[clamp(26px,4.4vw,40px)] font-medium leading-[1.18] tracking-[-0.03em]"
                style={{ "--n": words.length }}
            >
                {words.map(({ w, strong }, i) => (
                    <span key={i} className={`statement-word ${strong ? "text-foreground" : "text-muted-foreground"}`} style={{ "--i": i }}>
                        {w}{" "}
                    </span>
                ))}
            </p>
        </section>
    );
}
