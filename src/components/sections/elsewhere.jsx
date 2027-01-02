"use client";

import React, { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import SectionLabel from '../section-label'
import { usePortfolio } from '@/context/PortfolioData'

const handleOf = (url) => {
    try {
        return new URL(url).pathname.split('/').filter(Boolean).pop() || null
    } catch {
        return null
    }
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

function buildRows(profile, stats) {
    const lc = stats?.leetcode, cf = stats?.codeforces
    const rows = [
        { label: 'GitHub', href: profile.github, meta: (h) => `@${h}` },
        { label: 'LinkedIn', href: profile.linkedin, meta: (h) => `in/${h}` },
        {
            label: 'LeetCode', href: profile.leetcode,
            meta: (h) => [lc?.rating && `${lc.rating} rating`, lc?.solved && `${lc.solved} solved`].filter(Boolean).join(' · ') || `@${h}`,
        },
        {
            label: 'Codeforces', href: profile.codeforces,
            meta: (h) => (cf?.rating ? `${cf.rating} · ${cap(cf.rank)}` : `@${h}`),
        },
        { label: 'CodeChef', href: profile.codechef, meta: (h) => `@${h}` },
        { label: 'X', href: profile.twitter, meta: (h) => `@${h}` },
    ]
    // Placeholder links like "https://x.com" have no handle and are skipped
    return rows
        .map((r) => {
            const h = r.href && handleOf(r.href)
            return h ? { label: r.label, href: r.href, meta: r.meta(h) } : null
        })
        .filter(Boolean)
}

// Hovering a row floods it from the edge the pointer came in through, and a
// marquee of the same link runs inside (after the Codrops flowing menu).
// Leaving drains it out the way the pointer went.
function Row({ row, index }) {
    const bandRef = useRef(null)

    const edge = (e) => {
        const r = e.currentTarget.getBoundingClientRect()
        // Keyboard focus has no pointer position: come in from below
        if (!e.clientY && !e.clientX) return 'bottom'
        return e.clientY - r.top < r.height / 2 ? 'top' : 'bottom'
    }

    const enter = (e) => {
        const band = bandRef.current
        if (!band || band.dataset.on !== undefined || !document.documentElement.classList.contains('motion')) return
        const inner = band.firstElementChild
        const from = edge(e) === 'top' ? -101 : 101
        band.style.transition = inner.style.transition = 'none'
        band.style.transform = `translate3d(0, ${from}%, 0)`
        inner.style.transform = `translate3d(0, ${-from}%, 0)`
        band.getBoundingClientRect()
        band.style.transition = inner.style.transition = ''
        band.style.transform = inner.style.transform = 'translate3d(0, 0, 0)'
        band.dataset.on = ''
    }

    const leave = (e) => {
        const band = bandRef.current
        if (!band || band.dataset.on === undefined) return
        // Blurring while the pointer is still on the row keeps it filled
        if (e.type === 'blur' && e.currentTarget.matches(':hover')) return
        const inner = band.firstElementChild
        const to = edge(e) === 'top' ? -101 : 101
        band.style.transform = `translate3d(0, ${to}%, 0)`
        inner.style.transform = `translate3d(0, ${-to}%, 0)`
        delete band.dataset.on
    }

    const external = !row.href.startsWith('mailto:')
    const chunk = (
        <>
            {[0, 1, 2, 3].map((i) => (
                <span key={i} className="flex shrink-0 items-center gap-6 pr-6">
                    <span>{row.label}</span>
                    <span className="font-mono text-sm opacity-60">{row.meta}</span>
                    <ArrowUpRight className="size-5 opacity-60" strokeWidth={1.5} aria-hidden />
                </span>
            ))}
        </>
    )

    return (
        <li data-reveal style={{ '--d': index }} className="border-t border-border last:border-b">
            <a
                href={row.href}
                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                onMouseEnter={enter}
                onMouseLeave={leave}
                onFocus={enter}
                onBlur={leave}
                className="flow-row group relative flex h-16 items-center gap-4 overflow-hidden px-1 outline-none sm:h-[76px]"
            >
                <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
                <span className="shrink-0 text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-[32px]">{row.label}</span>
                <span className="ml-auto min-w-0 truncate font-mono text-xs text-muted-foreground">{row.meta}</span>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden />

                <span ref={bandRef} className="flow-band" aria-hidden>
                    <span className="flow-band-inner">
                        <span className="flow-track text-2xl font-medium tracking-[-0.02em] sm:text-[32px]">
                            {chunk}
                            {chunk}
                        </span>
                    </span>
                </span>
            </a>
        </li>
    )
}

export default function Elsewhere() {
    const { profile, stats } = usePortfolio()
    if (!profile) return null
    const rows = buildRows(profile, stats)
    if (rows.length === 0) return null

    return (
        <section className="mt-16" id="elsewhere" aria-labelledby="elsewhere-heading">
            <SectionLabel id="elsewhere-heading">elsewhere</SectionLabel>
            <ul>
                {rows.map((row, i) => <Row key={row.label} row={row} index={i} />)}
            </ul>
        </section>
    )
}
