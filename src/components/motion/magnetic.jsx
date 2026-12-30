"use client";

import { useEffect, useRef } from "react";

// Leans its child toward the cursor while hovered and springs back on leave
export default function Magnetic({ children, strength = 0.28 }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || !document.documentElement.classList.contains("motion")) return;
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

        const onMove = (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - (r.left + r.width / 2)) * strength;
            const y = (e.clientY - (r.top + r.height / 2)) * strength;
            el.style.transition = "transform 120ms var(--ease-out)";
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        };
        const onLeave = () => {
            el.style.transition = "transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)";
            el.style.transform = "";
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        return () => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
        };
    }, [strength]);

    return <span ref={ref} className="inline-flex will-change-transform">{children}</span>;
}
