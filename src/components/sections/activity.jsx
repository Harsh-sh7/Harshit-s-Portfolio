"use client";

import React from 'react'
import GithubCalendar from '../github-calendar'
import SectionLabel from '../section-label'
import { usePortfolio } from '@/context/PortfolioData';

// Grouped so a recruiter can scan it in one pass. Edit freely.
const techStack = [
    { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'SQL'] },
    { group: 'Frontend', items: ['React', 'Next.js', 'Tailwind CSS'] },
    { group: 'Backend', items: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'MySQL'] },
    { group: 'AI', items: ['LangChain', 'LangGraph'] },
    { group: 'Infra', items: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Bash', 'Git'] },
    { group: 'Tools', items: ['GitHub', 'Figma', 'Postman'] },
]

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
        <>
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

            <section className="mt-16" id="stack" aria-labelledby="stack-heading">
<SectionLabel id="stack-heading">stack</SectionLabel>
                <dl className="divide-y divide-border border-y border-border">
                    {techStack.map(({ group, items }, i) => (
                        <div key={group} data-reveal style={{ '--d': i }} className="grid grid-cols-[88px_1fr] gap-4 py-3 sm:grid-cols-[120px_1fr]">
                            <dt className="pt-px font-mono text-xs leading-6 text-muted-foreground">{group}</dt>
                            <dd className="flex flex-wrap gap-x-4 gap-y-1 text-sm leading-6 text-foreground">
                                {items.map((item) => <span key={item}>{item}</span>)}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>
        </>
    )
}
