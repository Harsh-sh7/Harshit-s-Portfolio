"use client";

import React from 'react'
import GithubCalendar from '../github-calendar'
import SectionLabel from '../section-label'
import { usePortfolio } from '@/context/PortfolioData';

function githubUsername(url) {
    if (!url?.includes('github.com')) return process.env.NEXT_PUBLIC_GITHUB_USERNAME || '';
    const parts = url.split('/').filter(Boolean);
    const name = parts[parts.length - 1];
    return name && name.toLowerCase() !== 'github.com' ? name : process.env.NEXT_PUBLIC_GITHUB_USERNAME || '';
}

export default function Activity() {
    const { profile } = usePortfolio();
    const username = profile ? githubUsername(profile.github?.trim()) : '';

    return (
        <section className="mt-16" id="activity" aria-label="GitHub activity">
            <SectionLabel
                action={username && (
                    <a
                        href={`https://github.com/${username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
                    >
                        @{username}
                    </a>
                )}
            >
                activity
            </SectionLabel>
            {username ? (
                <GithubCalendar username={username} />
            ) : (
                <div className="h-[132px] animate-pulse rounded-2xl bg-muted" />
            )}
        </section>
    )
}
