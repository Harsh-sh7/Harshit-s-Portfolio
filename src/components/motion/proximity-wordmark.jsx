"use client";

import { useEffect, useRef } from "react";

const REST = 300, PEAK = 820, RADIUS = 260;

// An oversized wordmark whose letters thicken as the cursor comes near
// (React Bits' VariableProximity idea), using Geist's variable weight axis.
// When it first scrolls into view a weight wave runs across it, which is
// also what touch devices get.
export default function ProximityWordmark({ text }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || !document.documentElement.classList.contains("motion")) return;
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

        const letters = [...el.querySelectorAll("[data-l]")];
        const current = letters.map(() => REST);
        const target = letters.map(() => REST);
        let centers = [];
        let frame = 0, visible = false;

        // Measured at rest weight so the letters' own movement doesn't feed back
        const measure = () => {
            centers = letters.map((l) => {
                const r = l.getBoundingClientRect();
                return { x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY };
            });
        };

        const tick = () => {
            frame = 0;
            let moving = false;
            letters.forEach((l, i) => {
                current[i] += (target[i] - current[i]) * 0.18;
                if (Math.abs(target[i] - current[i]) > 0.5) moving = true;
                l.style.fontWeight = Math.round(current[i]);
            });
            if (moving) frame = requestAnimationFrame(tick);
        };

        const onMove = (e) => {
            if (!visible) return;
            if (!centers.length) measure();
            const px = e.clientX + window.scrollX, py = e.clientY + window.scrollY;
            centers.forEach((c, i) => {
                const d = Math.hypot(px - c.x, (py - c.y) * 1.3);
                const f = Math.max(0, 1 - d / RADIUS);
                target[i] = REST + (PEAK - REST) * f * f;
            });
            if (!frame) frame = requestAnimationFrame(tick);
        };
        const onLeave = () => { target.fill(REST); if (!frame) frame = requestAnimationFrame(tick); };

        const io = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible) measure(); else onLeave();
        });
        io.observe(el);
        const ro = new ResizeObserver(() => { centers = []; });
        ro.observe(el);
        window.addEventListener("pointermove", onMove, { passive: true });
        el.addEventListener("pointerleave", onLeave);

        return () => {
            io.disconnect(); ro.disconnect();
            window.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
            cancelAnimationFrame(frame);
        };
    }, []);

    return (
        <div data-observe className="relative left-1/2 w-screen -translate-x-1/2 select-none overflow-hidden">
            <p
                ref={ref}
                aria-hidden
                className="wordmark text-center text-[clamp(96px,23vw,320px)] leading-[0.82] tracking-[-0.065em] text-foreground"
                style={{ fontWeight: REST }}
            >
                {[...text].map((ch, i) => (
                    <span key={i} data-l className="wordmark-letter inline-block" style={{ "--i": i }}>{ch}</span>
                ))}
            </p>
        </div>
    );
}
