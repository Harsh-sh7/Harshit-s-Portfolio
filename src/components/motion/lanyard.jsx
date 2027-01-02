"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { usePortfolio } from '@/context/PortfolioData'

// A conference badge on a strap, hanging in the right-hand gutter on wide
// screens. The strap is a Verlet rope (a string of points held together by
// distance constraints); the card is one heavy point on a rigid link, so it
// swings like a pendulum, can be thrown, and flips when clicked. The loop
// sleeps as soon as the badge stops moving or leaves the screen.

const SEGMENTS = 9
const SEG_LEN = 18
const CLIP = 26
const CARD_W = 212
const CARD_H = 316
const HANG = CLIP + CARD_H / 2
const REACH = SEGMENTS * SEG_LEN + HANG
const GRAVITY = 2400
const STEP = 1 / 120
const ITERATIONS = 12
const DAMPING = 0.993
const CARD_INV_MASS = 0.18

const motionOn = () => document.documentElement.classList.contains('motion')

// Local time in India, refreshed every half minute; empty on the server so
// the markup matches before hydration
const subscribeClock = (cb) => {
    const id = setInterval(cb, 30000)
    return () => clearInterval(id)
}
const istNow = () =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(new Date())

function IstClock() {
    const time = useSyncExternalStore(subscribeClock, istNow, () => '')
    return <span className="tabular-nums">{time ? `${time} IST` : '\u00a0'}</span>
}

// Deterministic bars from a string, so the barcode is the same every visit
function barcode(seed, width) {
    let h = 2166136261
    for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
    const bars = []
    let x = 0
    while (x < width) {
        h ^= h << 13; h ^= h >>> 17; h ^= h << 5
        const w = 1 + (Math.abs(h) % 3)
        const gap = 1 + ((Math.abs(h) >> 4) % 3)
        if (x + w > width) break
        bars.push([x, w])
        x += w + gap
    }
    return bars
}

function restingPoints() {
    const pts = []
    for (let i = 0; i <= SEGMENTS; i++) pts.push({ x: 0, y: i * SEG_LEN, px: 0, py: i * SEG_LEN })
    const y = SEGMENTS * SEG_LEN + HANG
    pts.push({ x: 0, y, px: 0, py: y })
    return pts
}

// Bunched up above the screen, ready to drop
function droppingPoints() {
    const pts = []
    for (let i = 0; i <= SEGMENTS; i++) pts.push({ x: i * 3, y: -i * 8, px: i * 3, py: -i * 8 })
    pts.push({ x: 70, y: -HANG - 40, px: 70, py: -HANG - 40 })
    return pts
}

function step(s) {
    const { pts } = s
    const last = pts.length - 1
    for (let i = 1; i <= last; i++) {
        const p = pts[i]
        if (s.grab && i === last) continue
        const vx = (p.x - p.px) * DAMPING
        const vy = (p.y - p.py) * DAMPING
        p.px = p.x
        p.py = p.y
        p.x += vx
        p.y += vy + GRAVITY * STEP * STEP
    }
    if (s.grab) {
        const c = pts[last]
        c.px = c.x
        c.py = c.y
        c.x = s.grab.tx
        c.y = s.grab.ty
    }
    for (let k = 0; k < ITERATIONS; k++) {
        for (let i = 0; i < last; i++) {
            const a = pts[i], b = pts[i + 1]
            const card = i === last - 1
            const len = card ? HANG : SEG_LEN
            const dx = b.x - a.x, dy = b.y - a.y
            const dist = Math.hypot(dx, dy) || 0.0001
            // The strap can go slack; the card link is rigid
            if (!card && dist <= len) continue
            const wa = i === 0 ? 0 : 1
            const wb = card ? (s.grab ? 0 : CARD_INV_MASS) : 1
            const sum = wa + wb
            if (!sum) continue
            const f = (dist - len) / dist / sum
            a.x += dx * f * wa; a.y += dy * f * wa
            b.x -= dx * f * wb; b.y -= dy * f * wb
        }
    }
}

export default function Lanyard() {
    const { profile, stats, experiences } = usePortfolio()
    const pathId = `strap-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
    const anchorRef = useRef(null)
    const pathRef = useRef(null)
    const cardRef = useRef(null)
    const areaRef = useRef(null)
    const tiltRef = useRef(null)
    const simRef = useRef(null)
    const [flipped, setFlipped] = useState(false)

    const ready = Boolean(profile?.name)

    useEffect(() => {
        if (!ready) return
        const card = cardRef.current, path = pathRef.current, tilt = tiltRef.current, area = areaRef.current
        const animated = motionOn()
        const s = {
            pts: animated ? droppingPoints() : restingPoints(),
            grab: null,
            raf: 0,
            last: 0,
            acc: 0,
            still: 0,
            visible: false,
            started: !animated,
        }
        simRef.current = s

        const render = () => {
            const { pts } = s
            let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`
            for (let i = 1; i < SEGMENTS; i++) {
                const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2
                d += `Q${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`
            }
            const end = pts[SEGMENTS], c = pts[SEGMENTS + 1]
            d += `L${end.x.toFixed(1)},${end.y.toFixed(1)}`
            path.setAttribute('d', d)
            const angle = Math.atan2(c.x - end.x, c.y - end.y)
            const spin = Math.max(-32, Math.min(32, (c.x - c.px) * 1.4))
            card.style.transform = `translate3d(${end.x}px, ${end.y}px, 0) rotate(${-angle}rad)`
            tilt.style.transform = `rotateY(${spin}deg)`
        }

        const loop = (now) => {
            s.acc += Math.min(0.05, (now - s.last) / 1000)
            s.last = now
            let moved = 0
            while (s.acc >= STEP) {
                step(s)
                s.acc -= STEP
            }
            for (const p of s.pts) moved = Math.max(moved, Math.abs(p.x - p.px) + Math.abs(p.y - p.py))
            render()
            s.still = !s.grab && moved < 0.02 ? s.still + 1 : 0
            if (s.still > 90 || !s.visible) { s.raf = 0; return }
            s.raf = requestAnimationFrame(loop)
        }

        const wake = () => {
            if (!animated || s.raf || !s.visible || !s.started) return
            s.last = performance.now()
            s.still = 0
            s.raf = requestAnimationFrame(loop)
        }
        s.wake = wake

        render()
        card.style.opacity = '1'

        const io = new IntersectionObserver(([entry]) => {
            s.visible = entry.isIntersecting
            if (s.visible) wake()
        })
        // Watch where the badge hangs, not the card: it starts off screen
        io.observe(area)

        // Let the hero intro play first, then drop in
        const startTimer = animated ? setTimeout(() => { s.started = true; wake() }, 900) : 0

        return () => {
            io.disconnect()
            clearTimeout(startTimer)
            cancelAnimationFrame(s.raf)
        }
    }, [ready])

    // Dragging: the card's centre follows the pointer; letting go keeps the
    // pointer's speed, so the badge can be thrown
    const onPointerDown = (e) => {
        const s = simRef.current
        if (!s || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const a = anchorRef.current.getBoundingClientRect()
        const c = s.pts[s.pts.length - 1]
        const lx = e.clientX - a.left, ly = e.clientY - a.top
        s.drag = { ox: c.x - lx, oy: c.y - ly, sx: e.clientX, sy: e.clientY, t0: performance.now(), moved: 0, vx: 0, vy: 0, lt: performance.now(), lx: e.clientX, ly: e.clientY }
        if (motionOn() && s.started) {
            s.grab = { tx: c.x, ty: c.y }
            s.wake?.()
        }
    }

    const onPointerMove = (e) => {
        const s = simRef.current
        if (!s?.drag) return
        const d = s.drag
        d.moved = Math.max(d.moved, Math.hypot(e.clientX - d.sx, e.clientY - d.sy))
        const now = performance.now()
        const dt = Math.max(1, now - d.lt)
        d.vx = d.vx * 0.5 + ((e.clientX - d.lx) / dt) * 0.5
        d.vy = d.vy * 0.5 + ((e.clientY - d.ly) / dt) * 0.5
        d.lt = now; d.lx = e.clientX; d.ly = e.clientY
        if (!s.grab) return
        const a = anchorRef.current.getBoundingClientRect()
        let tx = e.clientX - a.left + d.ox
        let ty = e.clientY - a.top + d.oy
        const r = Math.hypot(tx, ty)
        const max = REACH * 1.3
        if (r > max) { tx *= max / r; ty *= max / r }
        s.grab.tx = tx
        s.grab.ty = ty
    }

    const onPointerUp = () => {
        const s = simRef.current
        if (!s?.drag) return
        const d = s.drag
        s.drag = null
        if (s.grab) {
            const c = s.pts[s.pts.length - 1]
            // Pointer speed (px/ms) as px per physics step, capped so a flick
            // swings the badge rather than whipping it over the anchor
            const perStep = STEP * 1000
            c.px = c.x - Math.max(-22, Math.min(22, d.vx * perStep))
            c.py = c.y - Math.max(-22, Math.min(22, d.vy * perStep))
            s.grab = null
            s.wake?.()
        }
        // A click rather than a drag flips the card, with a little swing
        if (d.moved < 6 && performance.now() - d.t0 < 400) {
            setFlipped((f) => !f)
            if (motionOn() && s.started) {
                const c = s.pts[s.pts.length - 1]
                c.px += flipped ? -5 : 5
                s.wake?.()
            }
        }
    }

    if (!ready) return null

    const first = profile.name.split(' ')[0].toLowerCase()
    const latest = (experiences || []).find((x) => x.isVisible !== false)
    const handle = (() => {
        try { return new URL(profile.github).pathname.split('/').filter(Boolean).pop() } catch { return null }
    })()
    const bars = barcode(`${profile.name}${handle || ''}`, CARD_W - 40)
    const strapText = `~/${first}  ·  open to work  ·  `.repeat(6)

    return (
        <div aria-hidden className="pointer-events-none absolute left-[calc(75%+192px)] top-0 z-20 hidden xl:block">
            <div ref={anchorRef} className="absolute left-0 top-0 size-px">
                <div ref={areaRef} className="absolute top-0" style={{ left: -CARD_W / 2, width: CARD_W, height: REACH + CARD_H / 2 }} />
                <svg className="absolute left-0 top-0 overflow-visible" width="1" height="1">
                    <path id={pathId} ref={pathRef} fill="none" stroke="var(--foreground)" strokeWidth="13" />
                    <text dy="3" className="fill-background font-mono text-[7.5px] tracking-[0.12em]">
                        <textPath href={`#${pathId}`} startOffset="6">{strapText}</textPath>
                    </text>
                </svg>

                <div
                    ref={cardRef}
                    className="lanyard-card pointer-events-none absolute top-0 opacity-0"
                    style={{ left: -CARD_W / 2, width: CARD_W, transformOrigin: '50% 0' }}
                >
                    {/* Clip: a ring around the strap's end and a bar into the card */}
                    <div className="relative mx-auto" style={{ height: CLIP, width: 30 }}>
                        <div className="absolute left-1/2 top-[-4px] h-[14px] w-[22px] -translate-x-1/2 rounded-[5px] border-[2.5px] border-zinc-400 dark:border-zinc-500" />
                        <div className="absolute left-1/2 top-[8px] h-[22px] w-[10px] -translate-x-1/2 rounded-[3px] bg-linear-to-b from-zinc-300 to-zinc-400 dark:from-zinc-500 dark:to-zinc-600" />
                    </div>

                    <div className="[perspective:900px]">
                        <div ref={tiltRef} className="[transform-style:preserve-3d]">
                            <div
                                className={`lanyard-flip relative [transform-style:preserve-3d] ${flipped ? '[transform:rotateY(180deg)]' : ''}`}
                                style={{ height: CARD_H }}
                            >
                                <div
                                    className="pointer-events-auto absolute inset-0 cursor-grab touch-none select-none [transform-style:preserve-3d] active:cursor-grabbing"
                                    onPointerDown={onPointerDown}
                                    onPointerMove={onPointerMove}
                                    onPointerUp={onPointerUp}
                                    onPointerCancel={onPointerUp}
                                >
                                    <Front profile={profile} first={first} bars={bars} handle={handle} />
                                    <Back profile={profile} first={first} latest={latest} stats={stats} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

const face = 'absolute inset-0 flex flex-col overflow-hidden rounded-[16px] border border-border bg-card p-4 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.35)] [backface-visibility:hidden] dark:bg-popover dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0.9)]'

function Slot() {
    return <div className="mx-auto -mt-1 mb-3 h-[7px] w-10 rounded-full bg-background shadow-[inset_0_1px_2px_rgb(0_0_0/0.25)] ring-1 ring-border" />
}

function Front({ profile, first, bars, handle }) {
    return (
        <div className={face}>
            <Slot />
            <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                <span><span className="text-muted-foreground/60">~/</span>{first}</span>
                <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-signal" />
                    available
                </span>
            </div>
            <div className="mt-3 h-[118px] overflow-hidden rounded-[10px] border border-border bg-muted">
                {profile.imageUrl && (
                    <img src={profile.imageUrl} alt="" draggable={false} className="lanyard-photo size-full object-cover object-[50%_30%]" />
                )}
            </div>
            <p className="mt-3 text-[17px] font-medium leading-tight text-foreground">{profile.name}</p>
            <p className="mt-1 line-clamp-2 text-xs leading-snug text-muted-foreground">{profile.role}</p>
            <div className="mt-auto pt-3">
                <svg width={CARD_W - 40} height="22" className="block text-foreground" aria-hidden>
                    {bars.map(([x, w]) => <rect key={x} x={x} y="0" width={w} height="22" fill="currentColor" />)}
                </svg>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-muted-foreground">
                    <span>{handle ? `@${handle.toLowerCase()}` : first}</span>
                    <span className="text-muted-foreground/70">drag · click</span>
                </div>
            </div>
        </div>
    )
}

function Back({ profile, first, latest, stats }) {
    const rows = [
        profile.location && ['based in', profile.location],
        ['local time', <IstClock key="t" />],
        latest && ['latest role', `${latest.title}, ${latest.company}`],
    ].filter(Boolean)
    const cf = stats?.codeforces?.rating, lc = stats?.leetcode?.rating

    return (
        <div className={`${face} [transform:rotateY(180deg)]`}>
            <Slot />
            <p className="font-mono text-[10px] text-muted-foreground"><span className="text-muted-foreground/60">~/</span>{first}/about</p>
            <dl className="mt-4 flex flex-col gap-3.5">
                {rows.map(([k, v]) => (
                    <div key={k}>
                        <dt className="font-mono text-[10px] text-muted-foreground">{k}</dt>
                        <dd className="mt-0.5 text-[13px] leading-snug text-foreground">{v}</dd>
                    </div>
                ))}
            </dl>
            {(cf || lc) && (
                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border pt-3 font-mono">
                    {cf && <div><p className="text-[10px] text-muted-foreground">codeforces</p><p className="text-lg tabular-nums text-foreground">{cf}</p></div>}
                    {lc && <div><p className="text-[10px] text-muted-foreground">leetcode</p><p className="text-lg tabular-nums text-foreground">{lc}</p></div>}
                </div>
            )}
        </div>
    )
}
