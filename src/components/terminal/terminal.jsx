"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { usePortfolio } from "@/context/PortfolioData";
import { useTheme } from "@/context/ThemeContext";

const SECTIONS = ["experience", "projects", "activity", "contests", "stack", "contact", "elsewhere"];
const PAGES = ["about", "showcase"];
const LINKS = ["resume", "github", "linkedin", "leetcode", "codeforces"];

const istTime = () =>
    new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: true });

let lineId = 0;
const out = (text, tone = "out") => ({ id: ++lineId, text, tone });

export default function Terminal({ open, onClose }) {
    const router = useRouter();
    const pathname = usePathname();
    const { profile, stats, projects } = usePortfolio();
    const { toggleTheme, isDarkMode } = useTheme();

    const [input, setInput] = useState("");
    const [selected, setSelected] = useState(0);
    const [lines, setLines] = useState(() => [
        out("Welcome to ~/harshit. Type a command or pick one below.", "muted"),
    ]);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);

    const [motionOn] = useState(() => document.documentElement.classList.contains("motion"));
    const inputRef = useRef(null);
    const logRef = useRef(null);

    const commands = useMemo(() => [
        { cmd: "help", hint: "List every command" },
        { cmd: "whoami", hint: "Who is Harshit" },
        ...SECTIONS.map((s) => ({ cmd: `cd ${s}`, hint: `Jump to ${s}` })),
        ...PAGES.map((p) => ({ cmd: `cd ${p}`, hint: `Open the ${p} page` })),
        ...LINKS.filter((l) => (l === "resume" ? profile?.resumeUrl : profile?.[l])).map((l) => ({ cmd: `open ${l}`, hint: `Open ${l} in a new tab` })),
        { cmd: "stats", hint: "Competitive programming numbers" },
        { cmd: "projects", hint: "List projects" },
        { cmd: "email", hint: "Copy email address" },
        { cmd: "theme", hint: `Switch to ${isDarkMode ? "light" : "dark"} mode` },
        { cmd: "date", hint: "Local time in India" },
        { cmd: `motion ${motionOn ? "off" : "on"}`, hint: motionOn ? "Turn animations off" : "Turn animations on" },
        { cmd: "sudo hire-me", hint: "You know you want to" },
        { cmd: "clear", hint: "Clear the screen" },
        { cmd: "exit", hint: "Close the terminal" },
    ], [profile, isDarkMode, motionOn]);

    const query = input.trim().toLowerCase();
    const suggestions = useMemo(
        () => (query ? commands.filter((c) => c.cmd.startsWith(query) || c.cmd.includes(query)) : commands).slice(0, 7),
        [commands, query]
    );

    // Focus the prompt and lock page scroll while open
    useEffect(() => {
        if (!open) return;
        const root = document.documentElement;
        const prev = root.style.overflow;
        root.style.overflow = "hidden";
        const t = requestAnimationFrame(() => inputRef.current?.focus());
        return () => { root.style.overflow = prev; cancelAnimationFrame(t); };
    }, [open]);

    useEffect(() => {
        logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    }, [lines]);

    if (!open) return null;

    const goToSection = (id) => {
        if (pathname === "/") {
            // Wait a frame so the scroll lock is released first
            setTimeout(() => {
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                window.history.replaceState(null, "", `#${id}`);
            }, 40);
        } else {
            router.push(`/#${id}`);
        }
    };

    const later = (fn, ms = 380) => setTimeout(fn, ms);

    // Returns the output lines for a command, or null when it is unknown
    const execute = (raw) => {
        const [name, ...rest] = raw.trim().split(/\s+/);
        const arg = rest.join(" ").toLowerCase();

        switch (name?.toLowerCase()) {
            case "help":
                return commands.map((c) => out(`${c.cmd.padEnd(18, " ")}${c.hint}`));
            case "whoami":
                return [
                    out(`${profile?.name ?? "Harshit Shakya"} — ${profile?.role ?? "Full-stack developer"}`, "strong"),
                    profile?.bio && out(profile.bio),
                    profile?.location && out(`location: ${profile.location}`, "muted"),
                ].filter(Boolean);
            case "ls":
                return [out([...SECTIONS, ...PAGES.map((p) => `${p}/`)].join("   "))];
            case "cd": {
                const target = arg.replace(/^~?\/?/, "").replace(/\/$/, "");
                if (!target || target === "~" || target === "home") {
                    later(() => { onClose(); router.push("/"); window.scrollTo({ top: 0, behavior: "smooth" }); });
                    return [out("→ ~", "muted")];
                }
                if (SECTIONS.includes(target)) {
                    later(() => { onClose(); goToSection(target); });
                    return [out(`→ ~/${target}`, "muted")];
                }
                if (PAGES.includes(target)) {
                    later(() => { onClose(); router.push(`/${target}`); });
                    return [out(`→ ~/${target}`, "muted")];
                }
                return [out(`cd: no such directory: ${target}`, "error")];
            }
            case "open": {
                const url = arg === "resume" ? profile?.resumeUrl : profile?.[arg];
                if (!url) return [out(`open: nothing called "${arg}". Try ${LINKS.join(", ")}`, "error")];
                window.open(url, "_blank", "noopener,noreferrer");
                return [out(`Opened ${arg} in a new tab`, "muted")];
            }
            case "stats": {
                const lc = stats?.leetcode, cf = stats?.codeforces;
                const rows = [
                    lc?.rating && out(`leetcode     ${lc.rating}${lc.topPercentage ? `  (top ${lc.topPercentage}%)` : ""}`),
                    cf?.rating && out(`codeforces   ${cf.rating}${cf.rank ? `  (${cf.rank})` : ""}${cf.maxRating ? `  max ${cf.maxRating}` : ""}`),
                    lc?.solved && out(`solved       ${lc.solved} problems`),
                ].filter(Boolean);
                return rows.length ? rows : [out("Stats are offline right now", "muted")];
            }
            case "projects": {
                const list = (projects || []).filter((p) => p.isVisible !== false);
                if (!list.length) return [out("No projects loaded yet", "muted")];
                return list.map((p, i) => out(`${String(i + 1).padStart(2, "0")}  ${p.title}`));
            }
            case "email": {
                const email = profile?.email;
                if (!email) return [out("No email on file", "error")];
                navigator.clipboard?.writeText(email).catch(() => {});
                return [out(`Copied ${email}`, "strong")];
            }
            case "theme": {
                const want = arg === "dark" ? true : arg === "light" ? false : !isDarkMode;
                if (want !== isDarkMode) {
                    const r = inputRef.current?.getBoundingClientRect();
                    toggleTheme(r ? { x: r.left + 24, y: r.top + r.height / 2 } : undefined);
                }
                return [out(`Theme: ${want ? "dark" : "light"}`, "muted")];
            }
            case "date":
            case "time":
                return [out(`${istTime()} IST`)];
            case "sudo":
                if (arg.replace(/\s/g, "") === "hire-me" || arg === "hire me") {
                    later(() => { onClose(); goToSection("contact"); }, 1500);
                    return [
                        out("[sudo] password for recruiter: ********", "muted"),
                        out("Access granted. Opening a line to Harshit…", "strong"),
                    ];
                }
                return [out("Nice try. This incident will be reported.", "error")];
            case "motion": {
                const on = arg === "on" ? true : arg === "off" ? false : !motionOn;
                try { localStorage.setItem("motion", on ? "on" : "off"); } catch { }
                later(() => window.location.reload(), 700);
                return [out(`Animations ${on ? "on" : "off"}. Reloading…`, "muted")];
            }
            case "echo":
                return [out(rest.join(" "))];
            case "rm":
                return [out("Let’s not.", "error")];
            case "exit":
            case "quit":
                later(onClose, 120);
                return [];
            case "clear":
                return "clear";
            default:
                return null;
        }
    };

    const run = (raw) => {
        let text = raw.trim();
        if (!text) return;
        // A partly typed command runs the highlighted suggestion it starts
        const pick = suggestions[selected];
        if (pick && text.toLowerCase() === query && pick.cmd !== query && pick.cmd.startsWith(query)) text = pick.cmd;
        let result = execute(text);
        let shown = text;
        if (result === null && suggestions.length && query) {
            shown = suggestions[selected]?.cmd ?? text;
            result = execute(shown);
        }
        setHistory((h) => [shown, ...h].slice(0, 30));
        setHistoryIndex(-1);
        setInput("");
        setSelected(0);
        if (result === "clear") return setLines([]);
        const echo = out(shown, "cmd");
        setLines((prev) => [
            ...prev,
            echo,
            ...(result ?? [out(`zsh: command not found: ${text.split(/\s+/)[0]}. Type help`, "error")]),
        ].slice(-80));
    };

    const onKeyDown = (e) => {
        if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
        if (e.key === "Enter") {
            e.preventDefault();
            run(input || suggestions[selected]?.cmd || "");
            return;
        }
        if (e.key === "Tab") {
            e.preventDefault();
            if (suggestions[selected]) setInput(suggestions[selected].cmd);
            return;
        }
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelected((s) => (s + 1) % Math.max(suggestions.length, 1));
            return;
        }
        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (!input && history.length) {
                const next = Math.min(historyIndex + 1, history.length - 1);
                setHistoryIndex(next);
                setInput(history[next]);
                return;
            }
            setSelected((s) => (s - 1 + suggestions.length) % Math.max(suggestions.length, 1));
        }
        if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setLines([]); }
    };

    const tone = {
        out: "text-foreground/90",
        strong: "text-foreground",
        muted: "text-muted-foreground",
        error: "text-[#c2410c] dark:text-[#f0a37b]",
    };

    // Stagger only the lines added by the latest command
    const lastCmd = lines.findLastIndex((l) => l.tone === "cmd");

    return (
        <div className="fixed inset-0 z-[150] flex items-start justify-center px-4 pt-[12vh]" role="presentation">
            <div className="term-backdrop absolute inset-0 bg-background/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden />

            <div
                role="dialog"
                aria-modal="true"
                aria-label="Terminal"
                className="term-panel relative flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border bg-card font-mono text-[13px] shadow-[0_24px_64px_-16px_rgb(0_0_0/0.35)]"
            >
                <div className="flex h-10 items-center justify-between border-b border-border px-4 text-xs text-muted-foreground">
                    <span>harshit@portfolio: ~</span>
                    <button type="button" onClick={onClose} className="rounded border border-border px-1.5 py-0.5 text-[11px] transition-colors hover:text-foreground">
                        esc
                    </button>
                </div>

                <div ref={logRef} className="max-h-[38vh] min-h-24 overflow-y-auto px-4 py-3 leading-6" aria-live="polite">
                    {lines.map((line, i) =>
                        line.tone === "cmd" ? (
                            <p key={line.id} className="term-line text-foreground" style={{ "--l": 0 }}>
                                <span className="text-signal">~ $</span> {line.text}
                            </p>
                        ) : (
                            <p
                                key={line.id}
                                className={`term-line whitespace-pre-wrap break-words ${tone[line.tone]}`}
                                style={{ "--l": i > lastCmd ? i - lastCmd : 0 }}
                            >
                                {line.text}
                            </p>
                        )
                    )}
                </div>

                <label className="flex h-12 items-center gap-2 border-y border-border px-4">
                    <span className="text-signal" aria-hidden>~ $</span>
                    <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => { setInput(e.target.value); setSelected(0); }}
                        onKeyDown={onKeyDown}
                        spellCheck={false}
                        autoComplete="off"
                        autoCapitalize="off"
                        aria-label="Command"
                        aria-controls="term-suggestions"
                        aria-activedescendant={suggestions[selected] ? `term-s-${selected}` : undefined}
                        placeholder="Type a command"
                        className="h-full flex-1 bg-transparent text-foreground caret-signal outline-none placeholder:text-muted-foreground/60"
                    />
                </label>

                <ul id="term-suggestions" role="listbox" className="max-h-64 overflow-y-auto p-1.5">
                    {suggestions.map((s, i) => (
                        <li
                            key={s.cmd}
                            id={`term-s-${i}`}
                            role="option"
                            aria-selected={i === selected}
                            onPointerMove={() => setSelected(i)}
                            onClick={() => run(s.cmd)}
                            className={`flex h-9 cursor-pointer items-center justify-between gap-4 rounded-lg px-2.5 transition-colors duration-100 ${i === selected ? "bg-accent text-foreground" : "text-muted-foreground"}`}
                        >
                            <span>{s.cmd}</span>
                            <span className="truncate font-sans text-xs text-muted-foreground">{s.hint}</span>
                        </li>
                    ))}
                    {suggestions.length === 0 && (
                        <li className="px-2.5 py-2 text-muted-foreground">No match. Press enter to run it anyway</li>
                    )}
                </ul>

                <div className="flex items-center gap-4 border-t border-border px-4 py-2 font-sans text-[11px] text-muted-foreground">
                    <span><kbd className="font-mono">↑↓</kbd> select</span>
                    <span><kbd className="font-mono">tab</kbd> complete</span>
                    <span><kbd className="font-mono">↵</kbd> run</span>
                    <span className="ml-auto">try <span className="font-mono text-foreground/80">sudo hire-me</span></span>
                </div>
            </div>
        </div>
    );
}
