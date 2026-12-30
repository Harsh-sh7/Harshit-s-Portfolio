"use client";

import React from 'react'
import Link from 'next/link'
import { FaGithub, FaLinkedin } from 'react-icons/fa6'
import { MdOutlineEmail } from 'react-icons/md'
import { SiLeetcode, SiCodeforces, SiCodechef } from "react-icons/si";
import { socialLinks as configSocials } from '@/lib/config';
import { usePortfolio } from '@/context/PortfolioData';
import ProximityWordmark from './motion/proximity-wordmark';

const navLinks = [
    { label: "About", href: "/about" },
    { label: "Showcase", href: "/showcase" },
]

export default function Footer() {
    const { profile } = usePortfolio();

    const socials = [
        { label: "GitHub", href: profile?.github || configSocials.github, icon: FaGithub },
        { label: "LinkedIn", href: profile?.linkedin || configSocials.linkedin, icon: FaLinkedin },
        { label: "LeetCode", href: profile?.leetcode || configSocials.leetcode, icon: SiLeetcode },
        { label: "Codeforces", href: profile?.codeforces || configSocials.codeforces, icon: SiCodeforces },
        { label: "CodeChef", href: profile?.codechef || configSocials.codechef, icon: SiCodechef },
        { label: "Email", href: `mailto:${profile?.email || configSocials.email}`, icon: MdOutlineEmail },
    ];

    return (
        <footer className="mx-auto mt-8 w-full max-w-3xl px-6">
            <div className="flex flex-col items-center justify-between gap-5 border-t border-border py-8 md:flex-row">
                <div className="flex items-center gap-5 text-sm text-muted-foreground">
                    <p className="font-mono text-xs">© {new Date().getFullYear()} {profile?.name || 'Harshit Shakya'}</p>
                    {navLinks.map((link) => (
                        <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
                            {link.label}
                        </Link>
                    ))}
                </div>

                <ul className="flex items-center gap-1">
                    {socials.map(({ label, href, icon: Icon }) => (
                        <li key={label}>
                            <a
                                href={href}
                                {...(!href.startsWith('mailto:') && { target: '_blank', rel: 'noopener noreferrer' })}
                                aria-label={label}
                                title={label}
                                className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                                <Icon className="size-4" aria-hidden />
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
            <ProximityWordmark text={(profile?.name || 'Harshit').split(' ')[0].toLowerCase()} />
        </footer>
    )
}
