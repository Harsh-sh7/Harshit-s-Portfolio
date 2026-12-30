"use client";

import { useEffect, useRef } from "react";

// Two bands of oversized text drifting in opposite directions. Scrolling
// speeds them up and skews them, and scrolling back up flips the drift, the
// way React Bits' ScrollVelocity does. One rAF loop, transforms only, and it
// sleeps while the band is off-screen.
function Row({ items, outline }) {
    return (
        <div className="flex shrink-0 items-center" data-group>
            {items.map((item, i) => (
                <span key={i} className="flex items-center">
                    <span
                        className={`whitespace-nowrap px-6 text-[clamp(44px,8vw,104px)] font-medium leading-none tracking-[-0.04em] ${outline ? "text-transparent [-webkit-text-stroke:1px_var(--muted-foreground)]" : "text-foreground"}`}
                    >
                        {item}
                    </span>
                    <span className="size-3 shrink-0 rounded-[3px] bg-signal sm:size-4" aria-hidden />
                </span>
            ))}
        </div>
    );
}

export default function VelocityMarquee({ items, label }) {
    const bandRef = useRef(null);
    const rowRefs = [useRef(null), useRef(null)];

    useEffect(() => {
        const band = bandRef.current;
        if (!document.documentElement.classList.contains("motion")) return;

        const tracks = rowRefs.map((r) => r.current);
        const widths = tracks.map((t) => t.querySelector("[data-group]").offsetWidth);
        const pos = [0, -widths[1] / 2];
        let dir = 1, velocity = 0, lastY = window.scrollY, lastT = performance.now();
        let frame = 0, visible = false;

        const measure = () => tracks.forEach((t, i) => { widths[i] = t.querySelector("[data-group]").offsetWidth; });

        const tick = (now) => {
            const dt = Math.min(now - lastT, 50) / 1000;
            lastT = now;
            const y = window.scrollY;
            const raw = (y - lastY) / Math.max(dt, 0.001);
            lastY = y;
            velocity += (raw - velocity) * 0.12;
            if (Math.abs(raw) > 20) dir = raw > 0 ? 1 : -1;

            const speed = 60 + Math.min(Math.abs(velocity) * 0.5, 900);
            const skew = Math.max(-10, Math.min(10, velocity * -0.012));

            tracks.forEach((t, i) => {
                const sign = i === 0 ? -1 : 1;
                pos[i] += sign * dir * speed * dt;
                const wdt = widths[i] || 1;
                pos[i] = ((pos[i] % wdt) - wdt) % wdt; // keep within one group width
                t.style.transform = `translate3d(${pos[i]}px,0,0) skewX(${skew}deg)`;
            });
            frame = visible ? requestAnimationFrame(tick) : 0;
        };

        const io = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible && !frame) { lastT = performance.now(); lastY = window.scrollY; frame = requestAnimationFrame(tick); }
        });
        io.observe(band);
        const ro = new ResizeObserver(measure);
        tracks.forEach((t) => ro.observe(t));

        return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(frame); };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- refs are stable
    }, []);

    return (
        <section
            ref={bandRef}
            aria-label={label}
            className="relative left-1/2 my-20 w-screen -translate-x-1/2 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]"
        >
            <p className="sr-only">{items.join(", ")}</p>
            {[false, true].map((outline, i) => (
                <div key={i} ref={rowRefs[i]} className="flex w-max py-2 will-change-transform" aria-hidden>
                    {/* Three copies so the band never shows a gap while it wraps */}
                    <Row items={items} outline={outline} />
                    <Row items={items} outline={outline} />
                    <Row items={items} outline={outline} />
                </div>
            ))}
        </section>
    );
}
