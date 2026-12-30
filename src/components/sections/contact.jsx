'use client'

import React, { useState } from 'react'
import { Calendar, Mail, ArrowUpRight, Loader2, Check } from 'lucide-react';
import { FiLinkedin } from "react-icons/fi";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import SectionLabel from '../section-label';
import { socialLinks } from '@/lib/config';
import { usePortfolio } from '@/context/PortfolioData';

function ContactRow({ href, icon: Icon, title, meta, external = true }) {
    return (
        <a
            href={href}
            {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
            className="group flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition-colors duration-150 hover:border-foreground/15 hover:bg-accent/60"
        >
            <Icon className="size-[18px] shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" strokeWidth={1.5} aria-hidden />
            <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-foreground">{title}</span>
                <span className="block text-xs text-muted-foreground">{meta}</span>
            </span>
            <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden />
        </a>
    )
}

export default function Contact() {
    const [status, setStatus] = useState('idle');
    const [error, setError] = useState('');
    const { profile } = usePortfolio();

    const email = profile?.email || socialLinks.email;
    const busy = status === 'loading';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setError('');

        const form = e.currentTarget;
        const formData = new FormData(form);

        try {
            const response = await fetch('/api/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.get('name'),
                    email: formData.get('email'),
                    message: formData.get('message'),
                    honeypot: formData.get('honeypot'),
                }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.error || 'Something went wrong');
            }

            setStatus('success');
            form.reset();
        } catch (err) {
            setError(err.message);
            setStatus('error');
        }
    };

    return (
        <section className="mt-16" id="contact" aria-labelledby="contact-heading">
            <SectionLabel id="contact-heading">contact</SectionLabel>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div data-reveal className="surface flex flex-col p-5 sm:p-6">
                    <h3 className="text-[17px] font-medium text-foreground">Let’s work together</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        I’m available for work and reply within 24 hours.
                    </p>
                    <div className="mt-5 space-y-2">
                        <ContactRow href={`mailto:${email}`} icon={Mail} title={email} meta="Email" external={false} />
                        <ContactRow href={profile?.calcomUrl || socialLinks.calcom} icon={Calendar} title="Book a 30-minute call" meta="cal.com" />
                        <ContactRow href={profile?.linkedin || socialLinks.linkedin} icon={FiLinkedin} title="Connect on LinkedIn" meta="linkedin.com" />
                    </div>
                </div>

                <div data-reveal style={{ "--d": 1 }} className="surface flex flex-col p-5 sm:p-6">
                    <h3 className="text-[17px] font-medium text-foreground">Send a message</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">It lands straight in my inbox.</p>

                    {status === 'success' ? (
                        <div className="mt-5 flex flex-1 flex-col items-start justify-center gap-3 rounded-xl border border-border bg-background p-5" role="status">
                            <span className="flex size-8 items-center justify-center rounded-full bg-signal/15 text-signal">
                                <Check className="size-4" aria-hidden />
                            </span>
                            <p className="text-sm text-foreground">Message sent. I’ll get back to you within a day.</p>
                            <button type="button" onClick={() => setStatus('idle')} className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
                                Send another
                            </button>
                        </div>
                    ) : (
                        <form className="mt-5 flex flex-1 flex-col gap-3" onSubmit={handleSubmit}>
                            <input type="text" name="honeypot" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
                            <label className="sr-only" htmlFor="contact-name">Name</label>
                            <Input id="contact-name" type="text" placeholder="Name" autoComplete="name" disabled={busy} required name="name" />
                            <label className="sr-only" htmlFor="contact-email">Email</label>
                            <Input id="contact-email" type="email" placeholder="Email" autoComplete="email" disabled={busy} required name="email" />
                            <label className="sr-only" htmlFor="contact-message">Message</label>
                            <Textarea id="contact-message" rows={4} name="message" placeholder="What are you building?" disabled={busy} className="flex-1 resize-none" required />
                            {status === 'error' && (
                                <p className="text-sm text-destructive" role="alert">
                                    {error === 'Too many requests. Please try again later.' ? error : "Couldn't send that. Try again, or email me directly."}
                                </p>
                            )}
                            <Button type="submit" disabled={busy} className="h-10 w-full gap-2">
                                {busy ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Sending</> : 'Send message'}
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </section>
    )
}
