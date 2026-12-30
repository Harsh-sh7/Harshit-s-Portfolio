"use client";

import { useRef } from "react";

const GLYPHS = "abcdefghijklmnopqrstuvwxyz0123456789/~_-+=<>{}#$%&*";

// The name rises in letter by letter on load (CSS), and decodes like a
// terminal when hovered. The scramble writes straight to the DOM in one
// requestAnimationFrame loop, so React never re-renders.
export default function SplitName({ text }) {
    const ref = useRef(null);
    const running = useRef(false);

    const scramble = () => {
        const root = ref.current;
        if (!root || running.current) return;
        if (!document.documentElement.classList.contains("motion")) return;
        const spans = [...root.querySelectorAll("[data-ch]")];
        running.current = true;
        // Hold each letter's width so wider glyphs don't shift the line
        spans.forEach((s) => { s.style.width = `${s.offsetWidth}px`; });
        const start = performance.now();
        const tick = (now) => {
            const t = now - start;
            let done = true;
            spans.forEach((span, i) => {
                const settle = 120 + i * 35;
                if (t >= settle) {
                    span.textContent = span.dataset.ch;
                } else {
                    done = false;
                    if (Math.random() < 0.6) span.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
                }
            });
            if (done) {
                spans.forEach((s) => { s.style.width = ''; });
                running.current = false;
            }
            else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    let i = 0;
    const words = text.split(" ");

    return (
        <span ref={ref} onPointerEnter={scramble}>
            <span className="sr-only">{text}</span>
            <span aria-hidden>
                {words.map((word, w) => (
                    <span key={w} className="inline-block whitespace-nowrap">
                        {[...word].map((ch) => {
                            const idx = i++;
                            return (
                                <span key={idx} className="letter inline-block" style={{ "--i": idx }}>
                                    <span data-ch={ch} className="inline-block text-center">{ch}</span>
                                </span>
                            );
                        })}
                        {w < words.length - 1 && <span className="inline-block">&nbsp;</span>}
                    </span>
                ))}
            </span>
        </span>
    );
}
