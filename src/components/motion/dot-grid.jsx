"use client";

import { useEffect, useRef } from "react";

const GAP = 26;          // distance between dots
const RADIUS = 1;        // resting dot radius
const PULL = 150;        // cursor influence radius
const PUSH = 14;         // how far dots move away from the cursor
const RING = 70;         // shockwave band width

const hexToRgb = (hex) => {
    const h = hex.trim().replace("#", "");
    const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// A field of dots behind the hero. Near the cursor they part and light up in
// the accent; a click sends a shockwave. The loop only runs while something
// is moving, and stops entirely when the grid is off-screen.
export default function DotGrid() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const root = document.documentElement;
        const animated = root.classList.contains("motion");

        let w = 0, h = 0, dpr = 1;
        let xs, ys, ox, oy;      // rest positions and current offsets
        let count = 0;
        let fg = [237, 237, 239], accent = [76, 195, 138];
        let pointer = { x: -9999, y: -9999, active: false, last: 0 };
        const ripples = [];
        let frame = 0, visible = true;

        const readColors = () => {
            const s = getComputedStyle(root);
            fg = hexToRgb(s.getPropertyValue("--foreground") || "#ededef");
            accent = hexToRgb(s.getPropertyValue("--signal") || "#4cc38a");
        };

        const build = () => {
            const rect = canvas.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = rect.width; h = rect.height;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const cols = Math.ceil(w / GAP) + 1;
            const rows = Math.ceil(h / GAP) + 1;
            const offX = (w - (cols - 1) * GAP) / 2;
            count = cols * rows;
            xs = new Float32Array(count); ys = new Float32Array(count);
            ox = new Float32Array(count); oy = new Float32Array(count);
            let i = 0;
            for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
                xs[i] = offX + c * GAP; ys[i] = r * GAP + GAP / 2;
            }
        };

        const draw = (now) => {
            ctx.clearRect(0, 0, w, h);
            const [fr, fgc, fb] = fg;
            const [ar, ag, ab] = accent;
            let moving = false;

            // Resting dots go in one path; lit dots are drawn after it
            ctx.beginPath();
            const lit = [];
            for (let i = 0; i < count; i++) {
                let tx = 0, ty = 0, glow = 0;
                const x = xs[i], y = ys[i];

                if (pointer.active) {
                    const dx = x - pointer.x, dy = y - pointer.y;
                    const d = Math.hypot(dx, dy);
                    if (d < PULL && d > 0.01) {
                        const f = 1 - d / PULL;
                        const e = f * f;
                        tx += (dx / d) * PUSH * e;
                        ty += (dy / d) * PUSH * e;
                        glow = Math.max(glow, f);
                    }
                }

                for (const rp of ripples) {
                    const p = (now - rp.t) / rp.dur;
                    if (p >= 1) continue;
                    const dx = x - rp.x, dy = y - rp.y;
                    const d = Math.hypot(dx, dy) || 0.01;
                    const band = 1 - Math.abs(d - p * rp.max) / RING;
                    if (band > 0) {
                        const k = band * (1 - p);
                        tx += (dx / d) * 18 * k;
                        ty += (dy / d) * 18 * k;
                        glow = Math.max(glow, k);
                    }
                }

                ox[i] += (tx - ox[i]) * 0.16;
                oy[i] += (ty - oy[i]) * 0.16;
                if (Math.abs(tx - ox[i]) > 0.05 || Math.abs(ty - oy[i]) > 0.05) moving = true;

                const px = x + ox[i], py = y + oy[i];
                if (glow > 0.02) lit.push(px, py, glow);
                else { ctx.moveTo(px + RADIUS, py); ctx.arc(px, py, RADIUS, 0, Math.PI * 2); }
            }
            ctx.fillStyle = `rgba(${fr},${fgc},${fb},0.13)`;
            ctx.fill();

            for (let j = 0; j < lit.length; j += 3) {
                const g = lit[j + 2];
                const m = Math.min(1, g * 2.2); // reach full accent well before the center
                const r = Math.round(fr + (ar - fr) * m), gg = Math.round(fgc + (ag - fgc) * m), b = Math.round(fb + (ab - fb) * m);
                ctx.fillStyle = `rgba(${r},${gg},${b},${0.13 + g * 0.8})`;
                ctx.beginPath();
                ctx.arc(lit[j], lit[j + 1], RADIUS + g * 1.1, 0, Math.PI * 2);
                ctx.fill();
            }

            for (let k = ripples.length - 1; k >= 0; k--) if (now - ripples[k].t > ripples[k].dur) ripples.splice(k, 1);
            return moving || ripples.length > 0 || (pointer.active && now - pointer.last < 1200);
        };

        const loop = (now) => {
            frame = 0;
            if (!visible) return;
            if (draw(now)) frame = requestAnimationFrame(loop);
        };
        const kick = () => { if (!frame && visible) frame = requestAnimationFrame(loop); };

        const local = (e) => {
            const r = canvas.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientY >= r.top && e.clientY <= r.bottom };
        };
        const onMove = (e) => {
            if (e.pointerType !== "mouse") return;
            const p = local(e);
            pointer = { x: p.x, y: p.y, active: p.inside, last: performance.now() };
            kick();
        };
        const onDown = (e) => {
            const p = local(e);
            if (!p.inside) return;
            ripples.push({ x: p.x, y: p.y, t: performance.now(), dur: 1100, max: Math.max(w, h) * 0.7 });
            kick();
        };
        const onLeave = () => { pointer.active = false; kick(); };

        readColors();
        build();
        draw(performance.now());

        const ro = new ResizeObserver(() => { build(); draw(performance.now()); });
        ro.observe(canvas);
        const themeWatch = new MutationObserver(() => { readColors(); draw(performance.now()); });
        themeWatch.observe(root, { attributes: true, attributeFilter: ["class"] });

        const cleanups = [() => ro.disconnect(), () => themeWatch.disconnect()];

        if (animated) {
            const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) kick(); });
            io.observe(canvas);
            window.addEventListener("pointermove", onMove, { passive: true });
            window.addEventListener("pointerdown", onDown, { passive: true });
            document.documentElement.addEventListener("pointerleave", onLeave);
            // One shockwave from behind the name as the page opens
            const intro = setTimeout(() => {
                const r = canvas.getBoundingClientRect();
                const name = document.getElementById("hero-name")?.getBoundingClientRect();
                const x = name ? name.left - r.left + 40 : w / 2;
                const y = name ? name.top - r.top + name.height / 2 : h / 3;
                ripples.push({ x, y, t: performance.now(), dur: 1600, max: Math.max(w, h) });
                kick();
            }, 500);
            cleanups.push(
                () => io.disconnect(),
                () => window.removeEventListener("pointermove", onMove),
                () => window.removeEventListener("pointerdown", onDown),
                () => document.documentElement.removeEventListener("pointerleave", onLeave),
                () => clearTimeout(intro),
                () => cancelAnimationFrame(frame),
            );
        }

        return () => cleanups.forEach((fn) => fn());
    }, []);

    return (
        <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(100svh,880px)] [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
        >
            <canvas ref={canvasRef} className="size-full" />
        </div>
    );
}
