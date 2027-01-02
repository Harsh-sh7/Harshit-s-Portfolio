"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SiCodeforces, SiLeetcode } from 'react-icons/si'
import SectionLabel from '../section-label'
import RollingNumber from '../motion/rolling-number'
import { usePortfolio } from '@/context/PortfolioData'

// Codeforces rank ladder, lowest first
const CF_RANKS = [
    { min: 0, name: 'Newbie' },
    { min: 1200, name: 'Pupil' },
    { min: 1400, name: 'Specialist' },
    { min: 1600, name: 'Expert' },
    { min: 1900, name: 'Candidate Master' },
    { min: 2100, name: 'Master' },
    { min: 2300, name: 'International Master' },
    { min: 2400, name: 'Grandmaster' },
    { min: 2600, name: 'International Grandmaster' },
    { min: 3000, name: 'Legendary Grandmaster' },
]

const cfRankAt = (rating) => CF_RANKS.reduce((name, r) => (rating >= r.min ? r.name : name), CF_RANKS[0].name)

// UTC keeps server and client output identical
const dayLabel = (t) => new Date(t * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const monthLabel = (t) => new Date(t * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })

const MORPH_MS = 650
const SAMPLES = 72
const motionOn = () => typeof document !== 'undefined' && document.documentElement.classList.contains('motion')

function buildPlatforms(stats) {
    const list = []
    const cf = stats?.codeforces
    if (cf?.history?.length) {
        const h = cf.history
        const current = h[h.length - 1].r
        const next = CF_RANKS.find((r) => r.min > current)
        const floor = [...CF_RANKS].reverse().find((r) => current >= r.min)
        list.push({
            key: 'codeforces',
            label: 'Codeforces',
            icon: SiCodeforces,
            history: h,
            peak: Math.max(cf.maxRating || 0, ...h.map((e) => e.r)),
            best: Math.min(...h.map((e) => e.rank)),
            title: (e) => cfRankAt(e.r),
            lines: CF_RANKS.slice(1).map((r) => ({ v: r.min, label: r.name })),
            goal: next ? { v: next.min, label: next.name, from: floor.min, current } : null,
        })
    }
    const lc = stats?.leetcode
    if (lc?.history?.length) {
        const h = lc.history
        list.push({
            key: 'leetcode',
            label: 'LeetCode',
            icon: SiLeetcode,
            history: h,
            peak: Math.max(...h.map((e) => e.r)),
            best: Math.min(...h.map((e) => e.rank)),
            title: (e, latest) => (latest && lc.topPercentage ? `top ${lc.topPercentage}%` : 'contest rating'),
            lines: null,
            difficulty: lc.difficulty?.length ? lc.difficulty : null,
            solved: lc.solved,
        })
    }
    return list
}

// ---------------------------------------------------------------- geometry

function layout(platform, w, h) {
    // Right gutter holds the axis numbers, so they never sit on the line
    const pad = { l: 4, r: 44, t: 18, b: 24 }
    const values = platform.history.map((e) => e.r)
    let lo = Math.min(...values)
    let hi = Math.max(...values)
    if (platform.goal) hi = Math.max(hi, platform.goal.v)
    const span = Math.max(hi - lo, 80)
    const yMin = lo - span * 0.12
    const yMax = hi + span * 0.14
    const iw = w - pad.l - pad.r
    const ih = h - pad.t - pad.b
    const n = values.length
    const x = (i) => pad.l + (n === 1 ? iw / 2 : (i * iw) / (n - 1))
    const y = (v) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * ih
    const pts = values.map((v, i) => [x(i), y(v)])

    let lines
    if (platform.lines) {
        lines = platform.lines
            .filter((l) => l.v > yMin && l.v < yMax)
            .map((l) => ({ y: y(l.v), value: l.v, name: l.label, goal: platform.goal?.v === l.v }))
    } else {
        const step = yMax - yMin > 500 ? 200 : 100
        lines = []
        for (let v = Math.ceil(yMin / step) * step; v < yMax; v += step) lines.push({ y: y(v), value: v })
    }
    return { pts, lines, pad, iw, bottom: h - pad.b, w, h }
}

// Monotone cubic tangents (Fritsch–Carlson): smooth, never overshoots a point
function tangents(pts) {
    const n = pts.length
    if (n < 2) return [0]
    const m = []
    for (let i = 0; i < n - 1; i++) m.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]))
    const t = new Array(n)
    t[0] = m[0]
    t[n - 1] = m[n - 2]
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2
    for (let i = 0; i < n - 1; i++) {
        if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue }
        const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b
        if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i] }
    }
    return t
}

function curvePath(pts, t) {
    if (pts.length === 1) return `M${pts[0][0] - 0.01},${pts[0][1]}L${pts[0][0]},${pts[0][1]}`
    let d = `M${pts[0][0]},${pts[0][1]}`
    for (let i = 0; i < pts.length - 1; i++) {
        const h = (pts[i + 1][0] - pts[i][0]) / 3
        d += `C${pts[i][0] + h},${pts[i][1] + t[i] * h} ${pts[i + 1][0] - h},${pts[i + 1][1] - t[i + 1] * h} ${pts[i + 1][0]},${pts[i + 1][1]}`
    }
    return d
}

// The same curve evaluated at evenly spaced x, so two series can morph
function sampleCurve(pts, t, x0, x1) {
    const out = new Array(SAMPLES)
    const n = pts.length
    let i = 0
    for (let k = 0; k < SAMPLES; k++) {
        if (n === 1) { out[k] = pts[0][1]; continue }
        const xx = x0 + (k / (SAMPLES - 1)) * (x1 - x0)
        while (i < n - 2 && xx > pts[i + 1][0]) i++
        const dx = pts[i + 1][0] - pts[i][0]
        const u = Math.max(0, Math.min(1, (xx - pts[i][0]) / dx))
        const u2 = u * u, u3 = u2 * u
        out[k] = (2 * u3 - 3 * u2 + 1) * pts[i][1] + (u3 - 2 * u2 + u) * dx * t[i]
            + (-2 * u3 + 3 * u2) * pts[i + 1][1] + (u3 - u2) * dx * t[i + 1]
    }
    return out
}

const polyline = (ys, x0, x1) =>
    ys.map((y, k) => `${k ? 'L' : 'M'}${(x0 + (k / (SAMPLES - 1)) * (x1 - x0)).toFixed(1)},${y.toFixed(1)}`).join('')

const closeArea = (d, x0, x1, bottom) => `${d}L${x1},${bottom}L${x0},${bottom}Z`

// ---------------------------------------------------------------- chart

function Chart({ platform, hover, setHover, switched }) {
    const wrapRef = useRef(null)
    const lineRef = useRef(null)
    const areaRef = useRef(null)
    const shownRef = useRef(null) // { key, ys } currently on screen
    const [size, setSize] = useState({ w: 720, h: 208 })

    useEffect(() => {
        const el = wrapRef.current
        if (!el) return
        const ro = new ResizeObserver(([entry]) => {
            const w = Math.max(240, Math.round(entry.contentRect.width))
            setSize((s) => (s.w === w ? s : { w, h: w < 480 ? 180 : 208 }))
        })
        ro.observe(el)
        return () => ro.disconnect()
    }, [])

    const geo = useMemo(() => layout(platform, size.w, size.h), [platform, size])
    const tan = useMemo(() => tangents(geo.pts), [geo])
    const x0 = geo.pad.l
    const x1 = geo.w - geo.pad.r
    const path = useMemo(() => curvePath(geo.pts, tan), [geo, tan])
    const ys = useMemo(() => sampleCurve(geo.pts, tan, x0, x1), [geo, tan, x0, x1])

    // The line and its fill are drawn imperatively so a platform switch can
    // tween between the two curves without re-rendering every frame
    useLayoutEffect(() => {
        const line = lineRef.current, area = areaRef.current
        if (!line || !area) return
        const prev = shownRef.current
        const settle = () => {
            line.setAttribute('d', path)
            area.setAttribute('d', closeArea(path, geo.pts[0][0], geo.pts[geo.pts.length - 1][0], geo.bottom))
            shownRef.current = { key: platform.key, ys }
        }
        if (!prev || prev.key === platform.key || !motionOn()) { settle(); return }

        const from = prev.ys
        const start = performance.now()
        let frame = 0
        const tick = (now) => {
            const p = Math.min(1, (now - start) / MORPH_MS)
            const e = 1 - Math.pow(1 - p, 4)
            const cur = ys.map((v, k) => from[k] + (v - from[k]) * e)
            const d = polyline(cur, x0, x1)
            line.setAttribute('d', d)
            area.setAttribute('d', closeArea(d, x0, x1, geo.bottom))
            shownRef.current = { key: platform.key, ys: cur }
            if (p < 1) frame = requestAnimationFrame(tick)
            else settle()
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [platform.key, path, ys, geo, x0, x1])

    const n = geo.pts.length
    const pick = (clientX) => {
        const r = wrapRef.current.getBoundingClientRect()
        const i = n === 1 ? 0 : Math.round(((clientX - r.left - geo.pad.l) / geo.iw) * (n - 1))
        setHover(Math.max(0, Math.min(n - 1, i)))
    }
    const onKeyDown = (e) => {
        const cur = hover ?? n - 1
        const next = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: n - 1 }[e.key]
        if (next !== undefined) { e.preventDefault(); setHover(Math.max(0, Math.min(n - 1, next))) }
        else if (e.key === 'Escape') setHover(null)
    }

    const h = platform.history
    const active = hover ?? null
    const first = h[0], last = h[h.length - 1]

    return (
        <div ref={wrapRef} className="relative">
            <svg
                width="100%"
                height={size.h}
                viewBox={`0 0 ${size.w} ${size.h}`}
                preserveAspectRatio="none"
                className="block touch-pan-y select-none overflow-visible outline-none focus-visible:outline-none"
                role="img"
                aria-label={`${platform.label} rating over ${h.length} contests, from ${first.r} to ${last.r}, peak ${platform.peak}`}
                tabIndex={0}
                onPointerMove={(e) => pick(e.clientX)}
                onPointerDown={(e) => pick(e.clientX)}
                onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
                onBlur={() => setHover(null)}
                onKeyDown={onKeyDown}
            >
                <defs>
                    <linearGradient id="contest-fill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0" stopColor="var(--signal)" stopOpacity="0.16" />
                        <stop offset="1" stopColor="var(--signal)" stopOpacity="0" />
                    </linearGradient>
                </defs>

                <g key={`grid-${platform.key}`} className="chart-grid">
                    {geo.lines.map((l) => (
                        <g key={l.value}>
                            <line x1={x0} x2={x1} y1={l.y} y2={l.y} className={l.goal ? 'stroke-signal/40' : 'stroke-foreground/10'} strokeDasharray="2 4" strokeWidth="1" />
                            <text x={size.w} y={l.y} dy="0.32em" textAnchor="end" className={`font-mono text-[10px] tabular-nums ${l.goal ? 'fill-signal' : 'fill-muted-foreground'}`}>
                                {l.value}
                            </text>
                            {l.name && (
                                <text x={x0 + 2} y={l.y - 5} className={`font-mono text-[10px] ${l.goal ? 'fill-signal' : 'fill-muted-foreground/80'}`}>
                                    {l.goal ? `next: ${l.name}` : l.name}
                                </text>
                            )}
                        </g>
                    ))}
                </g>

                <path ref={areaRef} className="chart-area" fill="url(#contest-fill)" />
                <path ref={lineRef} className="chart-line" fill="none" stroke="var(--signal)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />

                {active !== null && (
                    <line x1={geo.pts[active][0]} x2={geo.pts[active][0]} y1={geo.pad.t - 6} y2={geo.bottom} className="stroke-foreground/25" strokeWidth="1" />
                )}

                <g
                    key={`dots-${platform.key}`}
                    style={{ '--base': switched ? `${MORPH_MS - 120}ms` : '120ms', '--span': switched ? '360ms' : '1400ms' }}
                >
                    {geo.pts.map(([px, py], i) => {
                        const isLast = i === n - 1
                        const on = active === i
                        return (
                            <g key={i} className="chart-dot" style={{ '--k': n === 1 ? 1 : i / (n - 1) }}>
                                {isLast && <circle cx={px} cy={py} r="4" className="chart-ring fill-signal" />}
                                <circle
                                    cx={px}
                                    cy={py}
                                    r={on ? 5 : isLast ? 4 : 2.75}
                                    className={`transition-[r] duration-150 ${on || isLast ? 'fill-signal' : 'fill-card'}`}
                                    stroke="var(--signal)"
                                    strokeWidth={on || isLast ? 0 : 1.5}
                                />
                            </g>
                        )
                    })}
                </g>

                <text x={x0} y={size.h - 4} className="fill-muted-foreground font-mono text-[10px]">{monthLabel(first.t)}</text>
                <text x={x1} y={size.h - 4} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">{monthLabel(last.t)}</text>
            </svg>
        </div>
    )
}

// ---------------------------------------------------------------- pieces

function PlatformTabs({ platforms, active, onChange }) {
    const index = Math.max(0, platforms.findIndex((p) => p.key === active))
    const onKeyDown = (e) => {
        const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
        if (!dir) return
        e.preventDefault()
        const next = platforms[(index + dir + platforms.length) % platforms.length]
        onChange(next.key)
        document.getElementById(`contest-tab-${next.key}`)?.focus()
    }

    return (
        <div role="tablist" aria-label="Contest platform" onKeyDown={onKeyDown} className="relative grid grid-cols-2 rounded-lg border border-border bg-card p-0.5">
            <span
                aria-hidden
                className="tab-pill absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-accent ring-1 ring-foreground/[0.06]"
                style={{ transform: `translateX(${index * 100}%)` }}
            />
            {platforms.map(({ key, label, icon: Icon }) => {
                const selected = key === active
                return (
                    <button
                        key={key}
                        id={`contest-tab-${key}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls="contest-panel"
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onChange(key)}
                        className={`relative z-10 flex h-7 items-center justify-center gap-1.5 px-2.5 font-mono text-xs transition-colors duration-150 ${selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <Icon className="size-3.5" aria-hidden />
                        {label}
                    </button>
                )
            })}
        </div>
    )
}

function Signed({ value }) {
    if (value === 0) return <span className="text-muted-foreground">±0</span>
    return (
        <span className={value > 0 ? 'text-signal' : 'text-muted-foreground'}>
            {value > 0 ? '+' : '−'}
            <RollingNumber value={Math.abs(value)} />
        </span>
    )
}

function GoalBar({ goal }) {
    const pct = Math.max(2, Math.min(100, ((goal.current - goal.from) / (goal.v - goal.from)) * 100))
    return (
        <div>
            <div className="flex items-baseline justify-between gap-4 font-mono text-xs text-muted-foreground">
                <span>Next rank: <span className="text-foreground">{goal.label}</span> at {goal.v}</span>
                <span className="tabular-nums">{goal.v - goal.current} to go</span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.08]">
                <div className="bar-grow h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
            </div>
        </div>
    )
}

function DifficultyBar({ difficulty, solved }) {
    const [focus, setFocus] = useState(null)
    const total = difficulty.reduce((n, d) => n + d.solved, 0) || 1
    const tones = ['bg-foreground/25', 'bg-foreground/55', 'bg-signal']
    return (
        <div onPointerLeave={() => setFocus(null)}>
            <div className="flex items-baseline justify-between gap-4 font-mono text-xs text-muted-foreground">
                <span><span className="text-foreground tabular-nums">{solved ?? total}</span> solved</span>
                <span className="flex gap-3">
                    {difficulty.map((d, i) => (
                        <span key={d.label} className={`transition-colors ${focus === i ? 'text-foreground' : ''}`}>
                            {d.label} <span className="tabular-nums">{focus === i ? `${d.solved}/${d.total}` : d.solved}</span>
                        </span>
                    ))}
                </span>
            </div>
            <div className="mt-2.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
                {difficulty.map((d, i) => (
                    <div
                        key={d.label}
                        onPointerEnter={() => setFocus(i)}
                        style={{ width: `${(d.solved / total) * 100}%`, '--b': i }}
                        className={`bar-grow h-full transition-opacity duration-150 ${tones[i] || tones[0]} ${focus !== null && focus !== i ? 'opacity-40' : ''}`}
                        title={`${d.solved} of ${d.total} ${d.label.toLowerCase()} problems`}
                    />
                ))}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------- section

export default function Contests() {
    const { stats } = usePortfolio()
    const platforms = useMemo(() => buildPlatforms(stats), [stats])
    const [activeKey, setActiveKey] = useState(null)
    const [hover, setHover] = useState(null)
    const [switched, setSwitched] = useState(false)

    if (platforms.length === 0) return null

    const platform = platforms.find((p) => p.key === activeKey) || platforms[0]
    const h = platform.history
    const index = hover ?? h.length - 1
    const entry = h[index]
    const latest = index === h.length - 1

    const choose = (key) => {
        if (key === platform.key) return
        setHover(null)
        setSwitched(true)
        setActiveKey(key)
    }

    const facts = [
        ['peak', platform.peak],
        ['contests', h.length],
        ['best rank', platform.best.toLocaleString('en-US')],
    ]

    return (
        <section className="mt-16" id="contests" aria-labelledby="contests-heading">
            <SectionLabel
                id="contests-heading"
                action={platforms.length > 1 && <PlatformTabs platforms={platforms} active={platform.key} onChange={choose} />}
            >
                contests
            </SectionLabel>

            <div id="contest-panel" role="tabpanel" aria-labelledby={`contest-tab-${platform.key}`} data-observe className="surface p-4 sm:p-5">
                <div className="flex items-start justify-between gap-6">
                    <div className="min-w-0">
                        <div className="flex items-baseline gap-3">
                            <RollingNumber value={entry.r} className="font-mono text-[34px] font-medium leading-none tracking-tight text-foreground sm:text-[40px]" />
                            <span className="font-mono text-sm tabular-nums"><Signed value={entry.d} /></span>
                            <span className="text-sm text-muted-foreground">{platform.title(entry, latest)}</span>
                        </div>
                        <p className="mt-2.5 truncate font-mono text-xs text-muted-foreground" aria-live="polite">
                            <span className="text-foreground/80">{entry.name}</span>
                            <span> · {dayLabel(entry.t)} · rank {entry.rank.toLocaleString('en-US')}</span>
                        </p>
                    </div>
                    <dl className="hidden shrink-0 grid-cols-[auto_auto] gap-x-3 gap-y-1 font-mono text-xs sm:grid">
                        {facts.map(([k, v]) => (
                            <React.Fragment key={k}>
                                <dt className="text-right text-muted-foreground">{k}</dt>
                                <dd className="tabular-nums text-foreground">{v}</dd>
                            </React.Fragment>
                        ))}
                    </dl>
                </div>

                <div className="mt-5">
                    <Chart platform={platform} hover={hover} setHover={setHover} switched={switched} />
                </div>

                <dl className="mt-3 flex gap-4 font-mono text-xs sm:hidden">
                    {facts.map(([k, v]) => (
                        <div key={k} className="flex gap-1.5">
                            <dt className="text-muted-foreground">{k}</dt>
                            <dd className="tabular-nums text-foreground">{v}</dd>
                        </div>
                    ))}
                </dl>

                {(platform.goal || platform.difficulty) && (
                    <div key={platform.key} className="mt-4 border-t border-border pt-4">
                        {platform.goal ? <GoalBar goal={platform.goal} /> : <DifficultyBar difficulty={platform.difficulty} solved={platform.solved} />}
                    </div>
                )}
            </div>
        </section>
    )
}
