"use client";

import React from 'react'
import SectionLabel from '../section-label'
import { usePortfolio } from '@/context/PortfolioData';

export default function Experience() {
    const { experiences, settled } = usePortfolio();
    const visible = (experiences || []).filter(exp => exp.isVisible !== false);

    if (!experiences && !settled) {
        return (
            <section className="mt-16" aria-busy="true">
                <SectionLabel>experience</SectionLabel>
                <div className="h-48 animate-pulse rounded-2xl bg-muted" />
            </section>
        )
    }

    if (visible.length === 0) return null;

    return (
        <section className="mt-16" id="experience" aria-labelledby="experience-heading">
            <SectionLabel id="experience-heading">experience</SectionLabel>
            <ol className="flex flex-col gap-4">
                {visible.map((exp, idx) => (
                    <li key={exp._id || `${exp.company}-${exp.title}`} data-reveal style={{ "--d": idx }} className="spotlight surface surface-hover relative p-5 sm:p-6">
                        <div className="flex items-start gap-4">
                            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
                                {exp.logo ? (
                                    <img src={exp.logo} alt="" className="size-full object-contain" />
                                ) : (
                                    <span className="font-mono text-sm text-muted-foreground">{exp.company.charAt(0)}</span>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                    <h3 className="text-base font-medium text-foreground">{exp.title}</h3>
                                    <span className="font-mono text-xs text-muted-foreground sm:shrink-0">{exp.date}</span>
                                </div>
                                <p className="mt-0.5 text-sm text-muted-foreground">
                                    {exp.company}
                                    {exp.location && <span> · {exp.location}</span>}
                                </p>
                            </div>
                        </div>

                        {exp.description && (
                            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/90">
                                {exp.description}
                            </p>
                        )}
                        {exp.bullets?.length > 0 && (
                            <ul className="mt-3 space-y-2">
                                {exp.bullets.map((bullet, i) => (
                                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                                        <span className="mt-[9px] h-px w-2.5 shrink-0 bg-muted-foreground/60" aria-hidden />
                                        <span>{bullet}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ol>
        </section>
    )
}
