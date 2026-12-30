"use client";

import { useEffect, useRef } from "react";

const SPARKS = 8, LENGTH = 14, RADIUS = 22, DURATION = 420;

// Tiny accent-colored sparks wherever you click. The canvas is idle until a
// click and stops drawing as soon as the last spark fades.
export default function ClickSpark() {
    const ref = useRef(null);

    useEffect(() => {
        if (!document.documentElement.classList.contains("motion")) return;
        const canvas = ref.current;
        const ctx = canvas.getContext("2d");
        const bursts = [];
        let frame = 0, color = "#4cc38a";

        const size = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const draw = (now) => {
            frame = 0;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.lineCap = "round";
            for (let b = bursts.length - 1; b >= 0; b--) {
                const p = (now - bursts[b].t) / DURATION;
                if (p >= 1) { bursts.splice(b, 1); continue; }
                const e = 1 - Math.pow(1 - p, 3);
                const dist = e * RADIUS, len = LENGTH * (1 - e);
                ctx.globalAlpha = 1 - p;
                for (let i = 0; i < SPARKS; i++) {
                    const a = (Math.PI * 2 * i) / SPARKS + bursts[b].spin;
                    const c = Math.cos(a), s = Math.sin(a);
                    ctx.beginPath();
                    ctx.moveTo(bursts[b].x + c * dist, bursts[b].y + s * dist);
                    ctx.lineTo(bursts[b].x + c * (dist + len), bursts[b].y + s * (dist + len));
                    ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
            if (bursts.length) frame = requestAnimationFrame(draw);
        };

        const onDown = (e) => {
            if (e.button !== 0) return;
            color = getComputedStyle(document.documentElement).getPropertyValue("--signal").trim() || color;
            bursts.push({ x: e.clientX, y: e.clientY, t: performance.now(), spin: Math.random() * 0.8 });
            if (!frame) frame = requestAnimationFrame(draw);
        };

        size();
        window.addEventListener("resize", size);
        window.addEventListener("pointerdown", onDown, { passive: true });
        return () => {
            window.removeEventListener("resize", size);
            window.removeEventListener("pointerdown", onDown);
            cancelAnimationFrame(frame);
        };
    }, []);

    return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[300] size-full" />;
}
