"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
    SiTypescript, SiJavascript, SiPython, SiOpenjdk, SiCplusplus, SiReact, SiNextdotjs,
    SiTailwindcss, SiNodedotjs, SiExpress, SiMongodb, SiPostgresql, SiMysql, SiLangchain,
    SiLanggraph, SiDocker, SiKubernetes, SiTerraform, SiGnubash, SiGit, SiGithub, SiFigma, SiPostman,
} from 'react-icons/si'
import { Database, Cloud } from 'lucide-react'
import SectionLabel from '../section-label'
import { usePortfolio } from '@/context/PortfolioData'

// Grouped so a recruiter can scan it in one pass. Edit freely: `alias` is
// what else someone might type to find the key.
const STACK = [
    {
        group: 'Languages', keys: [
            { name: 'TypeScript', icon: SiTypescript, alias: ['ts'] },
            { name: 'JavaScript', icon: SiJavascript, alias: ['js'] },
            { name: 'Python', icon: SiPython, alias: ['py'] },
            { name: 'Java', icon: SiOpenjdk },
            { name: 'C++', icon: SiCplusplus, alias: ['cpp'] },
            { name: 'SQL', icon: Database },
        ],
    },
    {
        group: 'Frontend', keys: [
            { name: 'React', icon: SiReact },
            { name: 'Next.js', icon: SiNextdotjs },
            { name: 'Tailwind CSS', icon: SiTailwindcss },
        ],
    },
    {
        group: 'Backend', keys: [
            { name: 'Node.js', icon: SiNodedotjs },
            { name: 'Express', icon: SiExpress },
            { name: 'MongoDB', icon: SiMongodb, alias: ['mongo'] },
            { name: 'PostgreSQL', icon: SiPostgresql, alias: ['pg', 'postgres'] },
            { name: 'MySQL', icon: SiMysql },
        ],
    },
    {
        group: 'AI', keys: [
            { name: 'LangChain', icon: SiLangchain },
            { name: 'LangGraph', icon: SiLanggraph },
        ],
    },
    {
        group: 'Infra', keys: [
            { name: 'Docker', icon: SiDocker },
            { name: 'Kubernetes', icon: SiKubernetes, alias: ['k8s'] },
            { name: 'AWS', icon: Cloud },
            { name: 'Terraform', icon: SiTerraform },
            { name: 'Bash', icon: SiGnubash, alias: ['shell'] },
            { name: 'Git', icon: SiGit },
        ],
    },
    {
        group: 'Tools', keys: [
            { name: 'GitHub', icon: SiGithub, alias: ['gh'] },
            { name: 'Figma', icon: SiFigma },
            { name: 'Postman', icon: SiPostman },
        ],
    },
]

const KEYS = STACK.flatMap(({ group, keys }) => keys.map((k) => ({ ...k, group })))
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#]/g, '')
const motionOn = () => document.documentElement.classList.contains('motion')

// Touch screens get "tap a key" instead of "type to find"
const subscribeHover = (cb) => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    mq.addEventListener('change', cb)
    return () => mq.removeEventListener('change', cb)
}
const useFinePointer = () => useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    () => true,
)

function findKeys(query) {
    const q = norm(query)
    if (!q) return []
    return KEYS
        .filter((k) => norm(k.name).startsWith(q) || k.alias?.some((a) => a.startsWith(q)))
        .sort((a, b) => Number(norm(b.name) === q) - Number(norm(a.name) === q))
}

const DEMO_WORD = 'next'

export default function Stack() {
    const { projects } = usePortfolio()
    const rootRef = useRef(null)
    const queryRef = useRef('')
    const visibleRef = useRef(false)
    const demoRef = useRef({ timers: [], started: false, running: false })
    const downTimer = useRef(0)
    const [query, setQueryState] = useState('')
    const [peek, setPeek] = useState(null) // { type: 'key' | 'group', name }
    const [down, setDown] = useState(null)
    const fine = useFinePointer()

    // Each change presses the best match, as if that key had been typed
    const setQuery = useCallback((q) => {
        queryRef.current = q
        setQueryState(q)
        const top = findKeys(q)[0]
        if (!top) return
        setDown(top.name)
        clearTimeout(downTimer.current)
        downTimer.current = setTimeout(() => setDown(null), 150)
    }, [])

    const stopDemo = useCallback(() => {
        const d = demoRef.current
        d.started = true
        d.timers.forEach(clearTimeout)
        d.timers = []
        if (d.running) { d.running = false; setQuery('') }
    }, [setQuery])

    // Which of my projects use each tool, matched by normalised name
    const usage = useMemo(() => {
        const map = new Map()
        for (const p of projects || []) {
            if (p.isVisible === false) continue
            for (const t of p.tech || []) {
                const key = norm(t.name || '')
                if (!key) continue
                if (!map.has(key)) map.set(key, [])
                map.get(key).push(p.title)
            }
        }
        return map
    }, [projects])

    const matches = useMemo(() => findKeys(query), [query])
    const best = matches[0] || null

    // A forgotten query clears itself
    useEffect(() => {
        if (!query || demoRef.current.running) return
        const t = setTimeout(() => setQuery(''), 4000)
        return () => clearTimeout(t)
    }, [query, setQuery])

    useEffect(() => () => clearTimeout(downTimer.current), [])

    // Type-to-find, only while the keyboard is mostly on screen and nothing
    // else has focus
    useEffect(() => {
        const onKey = (e) => {
            if (!visibleRef.current || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
            const t = e.target
            if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="dialog"]')) return
            const demoWasRunning = demoRef.current.running
            const q = demoWasRunning ? '' : queryRef.current
            if (e.key === 'Escape') { stopDemo(); setQuery(''); return }
            if (e.key === 'Backspace') {
                if (!queryRef.current) return
                e.preventDefault()
                stopDemo()
                if (!demoWasRunning) setQuery(q.slice(0, -1))
                return
            }
            if (e.key.length === 1 && /[a-z0-9+#.]/i.test(e.key)) {
                stopDemo()
                setQuery((q + e.key.toLowerCase()).slice(0, 16))
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [setQuery, stopDemo])

    // Visibility gates typing, and the first proper look plays a short demo
    useEffect(() => {
        const el = rootRef.current
        if (!el) return
        const demo = demoRef.current
        const io = new IntersectionObserver(([entry]) => {
            visibleRef.current = entry.intersectionRatio >= 0.35
            if (entry.intersectionRatio < 0.6 || demo.started) return
            demo.started = true
            if (!motionOn() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
            demo.running = true
            let at = 1300
            for (let i = 1; i <= DEMO_WORD.length; i++) {
                const q = DEMO_WORD.slice(0, i)
                demo.timers.push(setTimeout(() => setQuery(q), at))
                at += 190
            }
            at += 1400
            for (let i = DEMO_WORD.length - 1; i >= 0; i--) {
                const q = DEMO_WORD.slice(0, i)
                demo.timers.push(setTimeout(() => setQuery(q), at))
                at += 70
            }
            demo.timers.push(setTimeout(() => { demo.running = false }, at))
        }, { threshold: [0, 0.35, 0.6] })
        io.observe(el)
        return () => { io.disconnect(); demo.timers.forEach(clearTimeout) }
    }, [setQuery])

    // What the little screen says, and which LEDs are on
    let info
    let lit = new Set()
    if (query) {
        lit = new Set(matches.map((k) => k.name))
        info = best ? describe(best, usage) : `no match for “${query}”`
    } else if (peek?.type === 'group') {
        const g = STACK.find((s) => s.group === peek.name)
        lit = new Set(g.keys.map((k) => k.name))
        info = `${g.group} · ${g.keys.length} tools`
    } else if (peek?.type === 'key') {
        const k = KEYS.find((x) => x.name === peek.name)
        lit = new Set([k.name])
        info = describe(k, usage)
    }

    let index = 0

    return (
        <section className="mt-16" id="stack" aria-labelledby="stack-heading">
            <SectionLabel
                id="stack-heading"
                action={<span className="hidden font-mono text-xs text-muted-foreground sm:inline">{fine ? 'type to find a tool' : 'tap a key'}</span>}
            >
                stack
            </SectionLabel>

            <div
                ref={rootRef}
                data-observe
                className="kb-plate"
                onPointerDown={stopDemo}
                onPointerLeave={() => setPeek(null)}
            >
                <div className="kb-screen" id="kb-readout" aria-live="polite">
                    <span className="text-signal" aria-hidden>›</span>
                    <span className="text-foreground">{query}</span>
                    <span className="kb-caret -ml-1.5 text-signal" aria-hidden>▍</span>
                    <span className={`ml-auto min-w-0 truncate pl-3 text-right ${query && !best ? 'text-muted-foreground/70' : 'text-muted-foreground'}`}>
                        {info || (fine ? 'type a tool, or hover a key' : 'tap a key')}
                    </span>
                </div>

                <dl className="mt-3 flex flex-col gap-2.5">
                    {STACK.map(({ group, keys }) => (
                        <div key={group} className="flex flex-wrap gap-2 sm:grid sm:grid-cols-[88px_1fr]">
                            <dt className="contents">
                                <button
                                    type="button"
                                    className="keycap keycap-mod sm:w-full"
                                    style={{ '--k': index++ }}
                                    data-lit={peek?.type === 'group' && peek.name === group ? '' : undefined}
                                    onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek({ type: 'group', name: group })}
                                    onFocus={() => setPeek({ type: 'group', name: group })}
                                    onClick={() => setPeek({ type: 'group', name: group })}
                                    aria-describedby="kb-readout"
                                >
                                    {group.toLowerCase()}
                                    <span className="keycap-led" aria-hidden />
                                </button>
                            </dt>
                            <dd className="contents sm:flex sm:flex-wrap sm:gap-2">
                                {keys.map(({ name, icon: Icon }) => (
                                    <button
                                        key={name}
                                        type="button"
                                        className="keycap"
                                        style={{ '--k': index++ }}
                                        data-lit={lit.has(name) ? '' : undefined}
                                        data-down={down === name ? '' : undefined}
                                        onPointerEnter={(e) => e.pointerType === 'mouse' && setPeek({ type: 'key', name })}
                                        onFocus={() => setPeek({ type: 'key', name })}
                                        onClick={() => setPeek({ type: 'key', name })}
                                        aria-describedby="kb-readout"
                                    >
                                        <Icon className="size-4 shrink-0" aria-hidden />
                                        {name}
                                        <span className="keycap-led" aria-hidden />
                                    </button>
                                ))}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}

function describe(key, usage) {
    const used = usage.get(norm(key.name))
    return used?.length ? `${key.name} · used in ${used.join(', ')}` : `${key.name} · ${key.group}`
}
