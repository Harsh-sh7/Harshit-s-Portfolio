"use client";

import React from 'react';
import { Mail, FileText } from 'lucide-react';
import { SiGithub } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import CardStack from '@/components/card-stack';
import SectionLabel from '@/components/section-label';
import { renderMarkdown } from '@/lib/markdown';
import { usePortfolio } from '@/context/PortfolioData';

const TRAITS = ['curious', 'focused', 'obsessed', 'a solver'];

function AboutSkeleton() {
    return (
        <main id="main" className='mx-auto w-full max-w-3xl px-6 pb-16 pt-28 sm:pt-36' aria-busy="true">
            <div className="animate-pulse space-y-4">
                <div className="h-9 w-64 rounded-lg bg-muted" />
                <div className="h-9 w-56 rounded-lg bg-muted" />
                <div className="mt-8 h-5 w-full rounded bg-muted" />
                <div className="h-5 w-11/12 rounded bg-muted" />
                <div className="h-5 w-3/4 rounded bg-muted" />
            </div>
        </main>
    );
}

export default function About() {
    const { profile, settled } = usePortfolio();

    if (!profile && !settled) return <AboutSkeleton />;

    if (!profile) {
        return (
            <main id="main" className='mx-auto flex min-h-[60vh] w-full max-w-3xl items-center px-6 pt-28'>
                <p className="text-sm text-muted-foreground">This page couldn’t load. Refresh to try again.</p>
            </main>
        );
    }

    const paragraphs = (profile.aboutBody || "").split(/\r?\n\r?\n/).filter(p => p.trim());
    const [intro, ...journey] = paragraphs;

    const links = [
        profile.email && { href: `mailto:${profile.email}`, label: 'Email', icon: Mail },
        profile.linkedin && { href: profile.linkedin, label: 'LinkedIn', icon: FaLinkedin, external: true },
        profile.github && { href: profile.github, label: 'GitHub', icon: SiGithub, external: true },
        profile.resumeUrl && { href: profile.resumeUrl, label: 'Resume', icon: FileText, external: true },
    ].filter(Boolean);

    return (
        <main id="main" className='mx-auto w-full max-w-3xl px-6 pb-16 pt-28 sm:pt-36'>
            <h1 className='text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl'>
                <span className="block text-foreground">{profile.aboutHeading1 || "I solve problems,"}</span>
                <span className="block text-muted-foreground">{profile.aboutHeading2 || "they call it coding."}</span>
            </h1>

            <div className='mt-8 space-y-6 text-[17px] leading-[1.7] text-muted-foreground'>
                {intro && <p>{renderMarkdown(intro)}</p>}

                <p>
                    I’m{' '}
                    {TRAITS.map((t, i) => (
                        <React.Fragment key={t}>
                            <span className="font-mono text-[15px] text-foreground">{t}</span>
                            {i < TRAITS.length - 2 ? ', ' : i === TRAITS.length - 2 ? ' and ' : '.'}
                        </React.Fragment>
                    ))}
                </p>
            </div>

            {journey.length > 0 && (
                <section className="mt-16">
                    <SectionLabel>journey</SectionLabel>
                    <div className="space-y-6 text-[17px] leading-[1.7] text-muted-foreground">
                        {journey.map((para, idx) => <p key={idx}>{renderMarkdown(para)}</p>)}
                    </div>
                </section>
            )}

            {profile.aboutGallery?.length > 0 && (
                <section className="mt-16">
                    <SectionLabel>glimpse</SectionLabel>
                    <CardStack items={profile.aboutGallery} />
                </section>
            )}

            <section className="mt-16">
                <SectionLabel>connect</SectionLabel>
                <p className="text-[17px] leading-[1.7] text-muted-foreground">
                    Whether you have a problem that needs solving or just want to say hi, I’d love to hear from you.
                </p>
                <div className='mt-6 flex flex-wrap items-center gap-2'>
                    {links.map(({ href, label, icon: Icon, external }) => (
                        <a
                            key={label}
                            href={href}
                            {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors duration-150 hover:border-foreground/15 hover:bg-accent"
                        >
                            <Icon className="size-4" aria-hidden /> {label}
                        </a>
                    ))}
                </div>
            </section>
        </main>
    );
}
