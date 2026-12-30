"use client";

import React, { useEffect, useRef } from 'react'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { FiGithub } from "react-icons/fi"
import Link from 'next/link'
import SectionLabel from '../section-label'
import { usePortfolio } from '@/context/PortfolioData';

const FEATURED_COUNT = 4;

const hostOf = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return null; }
};

function ProjectCard({ project, priority, index, total }) {
    const caseStudy = `/projects/${project._id}`;
    const host = project.link ? hostOf(project.link) : null;

    return (
        <article
            data-stack-card
            style={{ "--i": index, top: `calc(88px + ${index} * 16px)` }}
            className="stack-card spotlight surface group sticky flex flex-col overflow-hidden sm:h-[340px] sm:flex-row"
        >
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-border bg-muted sm:aspect-auto sm:h-full sm:w-[46%] sm:border-b-0 sm:border-r">
                {project.image && (
                    <img
                        src={project.image}
                        alt=""
                        loading={priority ? 'eager' : 'lazy'}
                        className="card-img size-full object-cover object-top"
                    />
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
                <p className="mb-3 font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</p>
                <h3 className="text-[17px] font-medium leading-snug text-foreground">
                    {/* The title link covers the card, so the whole card opens the case study */}
                    <Link href={caseStudy} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-ring">
                        {project.title}
                    </Link>
                </h3>
                <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-muted-foreground">{project.description}</p>

                {project.tech?.length > 0 && (
                    <p className="mt-4 font-mono text-xs leading-5 text-muted-foreground">
                        {project.tech.map(t => t.name).join(' · ')}
                    </p>
                )}

                <div className="mt-auto flex items-center gap-1 pt-5">
                    <span className="mr-auto inline-flex items-center gap-1 text-sm font-medium text-foreground">
                        Case study
                        <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
                    </span>
                    {project.github && (
                        <a
                            href={project.github}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} source code on GitHub`}
                            title="Source code"
                            className="relative z-10 flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                            <FiGithub className="size-[18px]" aria-hidden />
                        </a>
                    )}
                    {project.link && (
                        <a
                            href={project.link}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} live site`}
                            title={host || 'Live site'}
                            className="relative z-10 inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                            Live
                            <ArrowUpRight className="size-3.5" aria-hidden />
                        </a>
                    )}
                </div>
            </div>
            {/* Darkens as later cards stack on top */}
            <div className="stack-dim pointer-events-none absolute inset-0 z-[4] bg-black" aria-hidden />
        </article>
    )
}

// As each card pins, later cards slide over it; covered cards shrink back and
// dim (like React Bits' ScrollStack). One rAF-throttled scroll handler writes
// a single CSS variable per card.
function useStack(ref, count) {
    useEffect(() => {
        const root = ref.current;
        if (!root || !document.documentElement.classList.contains('motion')) return;
        let frame = 0;
        const update = () => {
            frame = 0;
            const cards = [...root.querySelectorAll('[data-stack-card]')];
            const tops = cards.map((c) => c.getBoundingClientRect().top);
            const pins = cards.map((c) => parseFloat(getComputedStyle(c).top));
            const h = cards[0]?.offsetHeight || 1;
            cards.forEach((card, i) => {
                let depth = 0;
                for (let j = i + 1; j < cards.length; j++) {
                    depth += Math.max(0, Math.min(1, 1 - (tops[j] - pins[j]) / h));
                }
                card.style.setProperty('--depth', depth.toFixed(3));
            });
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            cancelAnimationFrame(frame);
        };
    }, [ref, count]);
}

export default function Projects() {
    const { projects, settled } = usePortfolio();
    const visible = (projects || []).filter(p => p.isVisible !== false);
    const stackRef = useRef(null);
    const featured = visible.slice(0, FEATURED_COUNT);
    useStack(stackRef, featured.length);

    if (!projects && !settled) {
        return (
            <section className="mt-16" aria-busy="true">
                <SectionLabel>projects</SectionLabel>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="h-80 animate-pulse rounded-2xl bg-muted" />
                    <div className="h-80 animate-pulse rounded-2xl bg-muted" />
                </div>
            </section>
        )
    }

    if (visible.length === 0) return null;

    const more = visible.length > FEATURED_COUNT;

    return (
        <section className="mt-16" id="projects" aria-labelledby="projects-heading">
            <SectionLabel
                id="projects-heading"
                action={more && (
                    <Link href="/showcase/Projects" className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground">
                        all {visible.length} →
                    </Link>
                )}
            >
                projects
            </SectionLabel>
            <div ref={stackRef} className="flex flex-col gap-6 pb-[12vh]">
                {featured.map((project, i) => (
                    <ProjectCard key={project._id} project={project} priority={i < 2} index={i} total={featured.length} />
                ))}
            </div>
        </section>
    )
}
