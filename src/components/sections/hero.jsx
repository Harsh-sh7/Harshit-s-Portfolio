"use client";

import React from 'react';
import { MapPin, Mail, Clock, FileText, ArrowUpRight } from 'lucide-react';
import { SiGithub, SiLeetcode, SiCodeforces } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import RelativeTime from '../relative-time';
import { usePortfolio } from '@/context/PortfolioData';
import Odometer from '../motion/odometer';
import SplitName from '../motion/split-name';
import Magnetic from '../motion/magnetic';

const formatRank = (rank) => rank ? rank.charAt(0).toUpperCase() + rank.slice(1) : null;

function Stats({ stats, profile }) {
    const lc = stats?.leetcode;
    const cf = stats?.codeforces;
    const items = [
        lc?.rating && {
            value: lc.rating,
            label: 'LeetCode rating',
            meta: lc.topPercentage ? `top ${lc.topPercentage}%` : null,
            href: profile.leetcode,
        },
        cf?.rating && {
            value: cf.rating,
            label: 'Codeforces rating',
            meta: formatRank(cf.rank),
            href: profile.codeforces,
        },
        lc?.solved && {
            value: lc.solved,
            label: 'Problems solved',
            meta: 'on LeetCode',
            href: profile.leetcode,
        },
    ].filter(Boolean);

    if (items.length === 0) return null;
    let digitsBefore = 0;

    return (
        <dl style={{ "--s": 3 }} className="hero-in mt-8 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card">
            {items.map((s) => {
                const delay = 650 + digitsBefore * 40;
                digitsBefore += String(s.value).length;
                return (
                <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-1 px-4 py-4 transition-colors duration-150 first:rounded-l-2xl last:rounded-r-2xl hover:bg-accent/60 sm:px-5"
                >
                    <dt className="order-2 text-xs text-muted-foreground sm:text-[13px]">{s.label}</dt>
                    <dd className="order-1 font-mono text-2xl font-medium tabular-nums tracking-tight text-foreground sm:text-[28px]">
                        <Odometer value={s.value} delay={delay} />
                    </dd>
                    {s.meta && (
                        <dd className="order-3 font-mono text-[11px] text-muted-foreground/80 sm:text-xs">{s.meta}</dd>
                    )}
                </a>
                );
            })}
        </dl>
    );
}

function HeroSkeleton() {
    return (
        <section aria-busy="true" className="animate-pulse">
            <div className="mb-8 flex items-center gap-4">
                <div className="size-16 shrink-0 rounded-2xl bg-muted" />
                <div className="flex flex-1 flex-col gap-2">
                    <div className="h-8 w-52 rounded-lg bg-muted" />
                    <div className="h-4 w-40 rounded bg-muted" />
                </div>
            </div>
            <div className="space-y-3">
                <div className="h-5 w-full rounded bg-muted" />
                <div className="h-5 w-11/12 rounded bg-muted" />
                <div className="h-5 w-2/3 rounded bg-muted" />
            </div>
            <div className="mt-8 h-[92px] rounded-2xl bg-muted" />
            <div className="mt-8 flex gap-2">
                <div className="h-10 w-28 rounded-lg bg-muted" />
                <div className="h-10 w-28 rounded-lg bg-muted" />
            </div>
        </section>
    );
}

export default function Hero() {
    const { profile, stats } = usePortfolio();

    if (!profile) return <HeroSkeleton />;

    const socials = [
        { label: 'GitHub', href: profile.github, icon: SiGithub },
        { label: 'LinkedIn', href: profile.linkedin, icon: FaLinkedin },
        { label: 'LeetCode', href: profile.leetcode, icon: SiLeetcode },
        { label: 'Codeforces', href: profile.codeforces, icon: SiCodeforces },
    ].filter((s) => s.href);

    return (
        <section aria-labelledby="hero-name">
            <div className="flex items-center gap-4">
                {profile.imageUrl && (
                    <img
                        alt=""
                        width={64}
                        height={64}
                        className="avatar-in size-14 shrink-0 rounded-2xl border border-border object-cover sm:size-16"
                        src={profile.imageUrl}
                    />
                )}
                <div className="min-w-0">
                    <h1 id="hero-name" className="text-[28px] font-medium leading-tight tracking-[-0.02em] text-foreground sm:text-4xl">
                        <SplitName text={profile.name} />
                    </h1>
                    <p style={{ "--s": 0 }} className="hero-in mt-1 text-[15px] text-muted-foreground sm:text-base">{profile.role}</p>
                </div>
            </div>

            <p style={{ "--s": 1 }} className="hero-in mt-8 text-pretty text-lg leading-[1.6] text-foreground sm:text-xl sm:leading-[1.55]">
                {profile.bio}
            </p>

            <ul style={{ "--s": 2 }} className="hero-in mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                    <span className="relative flex size-2">
                        <span className="live-ring absolute inset-0 rounded-full bg-signal" aria-hidden />
                        <span className="absolute inset-0 rounded-full bg-signal" />
                    </span>
                    <span className="text-foreground">Available for work</span>
                </li>
                {profile.location && (
                    <li className="flex items-center gap-2">
                        <MapPin className="size-4" strokeWidth={1.5} aria-hidden />
                        {profile.location}
                    </li>
                )}
                <li className="flex items-center gap-2">
                    <Clock className="size-4" strokeWidth={1.5} aria-hidden />
                    <RelativeTime />
                </li>
                <li>he/him</li>
            </ul>

            <Stats stats={stats} profile={profile} />

            <div style={{ "--s": 4 }} className="hero-in mt-8 flex flex-wrap items-center gap-3">
                <Magnetic>
                <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary/85 active:scale-[0.98]"
                >
                    <FileText className="size-4" strokeWidth={1.5} aria-hidden />
                    Resume
                    <ArrowUpRight className="size-3.5 opacity-60" aria-hidden />
                </a>
                </Magnetic>
                <Magnetic>
                <a
                    href="#contact"
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-[background-color,border-color,transform] duration-150 hover:border-foreground/15 hover:bg-accent active:scale-[0.98]"
                >
                    <Mail className="size-4" strokeWidth={1.5} aria-hidden />
                    Get in touch
                </a>
                </Magnetic>

                <div className="ml-1 flex items-center gap-1">
                    {socials.map(({ label, href, icon: Icon }) => (
                        <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={label}
                            title={label}
                            className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
                        >
                            <Icon className="size-[18px]" aria-hidden />
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
