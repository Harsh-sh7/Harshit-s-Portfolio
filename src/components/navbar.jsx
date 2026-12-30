"use client";

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import ThemeToggle from './theme-toggle'
import TerminalTrigger from './terminal/terminal-trigger'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from './ui/button';
import { HiMenu } from "react-icons/hi";
import { HyperText } from "@/components/ui/hyper-text"
import NavLinks from './nav-links';
import { usePortfolio } from '@/context/PortfolioData';

const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/showcase", label: "Showcase" },
]

export default function Navbar() {
    const { profile } = usePortfolio();
    const logoName = profile?.name ? profile.name.split(' ')[0].toLowerCase() : 'harshit';
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <header
            className={`fixed left-0 top-0 z-100 h-16 w-full border-b bg-background/90 backdrop-blur-md transition-colors duration-200 ${scrolled ? 'border-border' : 'border-transparent'}`}
        >
            <span className="scroll-progress" aria-hidden />
            <nav className='mx-auto flex h-full w-full max-w-3xl items-center px-6' aria-label="Main">
                <Link className="flex items-center font-mono text-sm font-medium" href="/" aria-label="Home">
                    <span className="text-muted-foreground">~/</span>
                    <HyperText className="text-sm">{logoName}</HyperText>
                </Link>

                <div className="ml-auto flex items-center gap-1.5">
                    <div className="hidden items-center gap-6 pr-3 md:flex">
                        <NavLinks links={links} />
                    </div>

                    <TerminalTrigger />
                    <ThemeToggle />

                    <div className="md:hidden">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" aria-label="Open menu">
                                    <HiMenu className="size-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="z-101 w-40">
                                {links.map(({ href, label }) => (
                                    <DropdownMenuItem key={href} asChild>
                                        <Link href={href} className="w-full cursor-pointer">
                                            {label}
                                        </Link>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </nav>
        </header>
    )
}
