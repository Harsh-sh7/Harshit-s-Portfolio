"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

// A single highlight slides between links under the pointer (clip-path, so
// it moves and resizes on the compositor), and fades out when the pointer
// leaves the group.
//
// The active link comes from the route segment, not the URL: on Vercel the
// server can render "/" under another pathname. The underline is always in
// the markup and only fades, so server and client HTML keep the same shape
// even if they disagree; an element that appears only on the client makes
// React re-render the whole page and drop the theme and motion classes.
const segmentOf = (href) => (href === "/" ? null : href.split("/")[1]);

export default function NavLinks({ links = [] }) {
    const segment = useSelectedLayoutSegment();
    const groupRef = useRef(null);
    const [pill, setPill] = useState(null);

    const moveTo = (el) => {
        const g = groupRef.current?.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        if (!g) return;
        // Appearing: jump straight to the link and fade in; already shown: slide
        setPill((p) => ({ left: r.left - g.left, right: g.right - r.right, on: true, instant: !p?.on }));
    };

    return (
        <div
            ref={groupRef}
            className="relative flex items-center"
            onMouseLeave={() => setPill((p) => (p ? { ...p, on: false } : p))}
        >
            <span
                aria-hidden
                className="nav-pill pointer-events-none absolute inset-y-0 left-0 right-0 rounded-lg bg-accent"
                style={{
                    clipPath: pill ? `inset(0 ${pill.right}px 0 ${pill.left}px round 8px)` : "inset(0 100% 0 0 round 8px)",
                    opacity: pill?.on ? 1 : 0,
                    ...(pill?.instant && { transition: "opacity 200ms ease-out" }),
                }}
            />
            {links.map(({ href, label }) => {
                const active = segmentOf(href) === segment;
                return (
                    <Link
                        key={href}
                        href={href}
                        onMouseEnter={(e) => moveTo(e.currentTarget)}
                        onFocus={(e) => moveTo(e.currentTarget)}
                        onBlur={() => setPill((p) => (p ? { ...p, on: false } : p))}
                        aria-current={active ? "page" : undefined}
                        className={`relative z-10 flex h-8 items-center rounded-lg px-3 text-sm transition-colors duration-150 ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                    >
                        {label}
                        <span aria-hidden className={`absolute inset-x-3 -bottom-px h-px bg-foreground/60 transition-opacity duration-150 ${active ? "opacity-100" : "opacity-0"}`} />
                    </Link>
                );
            })}
        </div>
    );
}
