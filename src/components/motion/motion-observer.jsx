"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not([data-shown]),[data-observe]:not([data-shown]),[data-type]:not([data-shown])";

// One IntersectionObserver for the whole site. Elements opt in with
// data-reveal (fade and rise), data-observe (children animate) or data-type
// (typed section label); this marks them data-shown once, and CSS does the rest.
// A delegated pointer listener feeds the card spotlight.
export default function MotionObserver() {
    useEffect(() => {
        window.__motion = true;
        const html = document.documentElement;
        const cleanups = [];

        if (html.classList.contains("motion") && "IntersectionObserver" in window) {
            const io = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        if (!entry.isIntersecting) continue;
                        entry.target.setAttribute("data-shown", "");
                        io.unobserve(entry.target);
                    }
                },
                { rootMargin: "0px 0px -40px 0px", threshold: 0 }
            );

            const scan = () => document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
            scan();

            // Sections render after data arrives and on route changes
            let frame = 0;
            const mo = new MutationObserver(() => {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(scan);
            });
            mo.observe(document.body, { childList: true, subtree: true });

            cleanups.push(() => { io.disconnect(); mo.disconnect(); cancelAnimationFrame(frame); });
        }

        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            let pending = null;
            let frame = 0;
            const onMove = (e) => {
                const card = e.target.closest?.(".spotlight");
                if (!card) return;
                pending = { card, x: e.clientX, y: e.clientY };
                if (frame) return;
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    const { card: c, x, y } = pending;
                    const r = c.getBoundingClientRect();
                    c.style.setProperty("--mx", `${x - r.left}px`);
                    c.style.setProperty("--my", `${y - r.top}px`);
                });
            };
            document.addEventListener("pointermove", onMove, { passive: true });
            cleanups.push(() => { document.removeEventListener("pointermove", onMove); cancelAnimationFrame(frame); });
        }

        return () => cleanups.forEach((fn) => fn());
    }, []);

    return null;
}
