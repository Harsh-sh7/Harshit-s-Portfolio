"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SquareTerminal } from "lucide-react";

// The terminal itself is only downloaded the first time it opens
const Terminal = dynamic(() => import("./terminal"), { ssr: false });

const isTyping = (el) =>
    el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

export default function TerminalTrigger() {
    const [open, setOpen] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [isMac, setIsMac] = useState(true);
    const buttonRef = useRef(null);

    const show = useCallback(() => { setLoaded(true); setOpen(true); }, []);
    const hide = useCallback(() => {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- platform is only known in the browser
        setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setLoaded(true);
                setOpen((o) => !o);
            } else if (e.key === "/" && !isTyping(document.activeElement)) {
                e.preventDefault();
                setLoaded(true);
                setOpen(true);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    return (
        <>
            <button
                ref={buttonRef}
                type="button"
                onClick={show}
                onPointerEnter={() => setLoaded(true)}
                aria-label="Open terminal"
                aria-keyshortcuts="Meta+K Control+K"
                className="inline-flex h-9 items-center gap-2 rounded-md px-2 text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
            >
                <SquareTerminal className="size-[18px]" strokeWidth={1.5} aria-hidden />
                <kbd className="hidden h-5 items-center rounded border border-border bg-card px-1.5 font-mono text-[11px] leading-none text-muted-foreground sm:inline-flex">
                    {isMac ? "⌘" : "Ctrl"} K
                </kbd>
            </button>
            {loaded && <Terminal open={open} onClose={hide} />}
        </>
    );
}
