"use client";

import React, { use, useState, useEffect, useRef } from 'react';
import { notFound, useRouter } from 'next/navigation';
import { Globe, ChevronLeft, Heart, Link as LinkIcon, Share2, MessageSquare, ArrowUpRight } from 'lucide-react';
import { FiGithub } from "react-icons/fi";
import Link from 'next/link';
import { getProjectById } from '@/lib/dataCache';
import { renderMarkdown } from '@/lib/markdown';
import { usePortfolio } from '@/context/PortfolioData';

// Lazy video: only starts loading when near the viewport
function LazyVideo({ src, className, ...props }) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setInView(true); obs.disconnect(); } },
            { rootMargin: '200px' }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    return (
        <div ref={ref} className={className} style={{ minHeight: '200px' }}>
            {inView && <video src={src} className="w-full h-full object-cover" autoPlay loop muted playsInline preload="metadata" {...props} />}
        </div>
    );
}

export default function ProjectDetailPage({ params }) {
    const resolvedParams = use(params);
    const id = resolvedParams.id;
    const router = useRouter();

    const [project, setProject]       = useState(null);
    const [loading, setLoading]       = useState(true);
    const [liked, setLiked]           = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const { profile } = usePortfolio();
    const profileName = profile?.name || 'Harshit Shakya';
    const [copied, setCopied]         = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            // ── Try cache first (instant if user visited homepage first) ──
            const cached = await getProjectById(id);
            if (cancelled) return;

            if (cached) {
                setProject(cached);
                setLikesCount(cached.caseStudy?.likes || 0);
                setLoading(false);
            } else {
                // Deep-link fallback: fetch directly
                try {
                    const res  = await fetch(`/api/projects/${id}`);
                    const data = await res.json();
                    if (!cancelled && data.success) {
                        setProject(data.data);
                        setLikesCount(data.data.caseStudy?.likes || 0);
                    }
                } catch (err) {
                    console.error('Error fetching project:', err);
                } finally {
                    if (!cancelled) setLoading(false);
                }
            }

        }

        load();
        return () => { cancelled = true; };
    }, [id]);

    useEffect(() => {
        if (project?.title) document.title = `${project.title} · Harshit Shakya`;
    }, [project?.title]);

    const handleLike = async () => {
        if (liked) return; // Prevent multiple likes in same session
        setLiked(true);
        setLikesCount(prev => prev + 1);

        try {
            const res = await fetch(`/api/projects/${id}/like`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setLikesCount(data.likes);
            }
        } catch (err) {
            console.error("Error liking project:", err);
        }
    };

    const copyProjectUrl = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: project?.title || "Check out this project!",
                    text: project?.description || "",
                    url: window.location.href,
                });
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.error("Error sharing:", err);
                }
            }
        } else {
            copyProjectUrl();
        }
    };

    if (loading) {
        return (
            <main id="main" className='px-6 pb-24 pt-32 sm:pt-36 w-full max-w-4xl mx-auto'>
                {/* Skeleton — matches real layout to avoid layout shift */}
                <div className="animate-pulse space-y-8">
                    {/* Back nav */}
                    <div className="h-4 w-24 bg-muted rounded" />
                    {/* Title + meta */}
                    <div className="space-y-4">
                        <div className="h-8 w-3/4 bg-muted rounded-lg" />
                        <div className="h-5 w-1/2 bg-muted rounded" />
                        <div className="flex gap-2 flex-wrap">
                            {[1,2,3].map(i => <div key={i} className="h-6 w-16 bg-muted rounded-full" />)}
                        </div>
                    </div>
                    {/* Hero image */}
                    <div className="h-64 w-full bg-muted rounded-2xl" />
                    {/* Content blocks */}
                    <div className="space-y-3">
                        <div className="h-4 bg-muted rounded w-full" />
                        <div className="h-4 bg-muted rounded w-5/6" />
                        <div className="h-4 bg-muted rounded w-4/6" />
                    </div>
                    <div className="h-48 w-full bg-muted rounded-2xl" />
                </div>
            </main>
        );
    }

    if (!project && !loading) {
        notFound();
    }

    const techStack = project.tech || [];
    const caseStudy = project.caseStudy || {};
    const blocks = caseStudy.blocks || [];

    return (
        <main id="main" className='px-6 pb-24 pt-32 sm:pt-36 w-full max-w-4xl mx-auto'>
            {/* Breadcrumb back navigation */}
            <div className="mb-8 flex items-center justify-between">
                <Link 
                    href="/#projects" 
                    className="group flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
                    Back to projects
                </Link>
                
                <div className="hidden font-mono text-xs text-muted-foreground sm:block">
                    ~/projects/<span className="text-foreground">{project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
                </div>
            </div>

            {/* Main Showcase Header Card */}
            <div className="surface mb-12 space-y-6 p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <img 
                            src={project.image} 
                            alt="" 
                            className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-xl border border-border shrink-0 bg-muted" 
                        />
                        <div>
                            <h1 className="text-2xl font-medium tracking-[-0.02em] text-foreground sm:text-3xl">{project.title}</h1>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">By {profileName}</p>
                        </div>
                    </div>
                    
                    {/* Header Action Buttons */}
                    <div className="flex flex-wrap gap-2 items-center">
                        <button 
                            onClick={copyProjectUrl} 
                            className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${copied ? 'border-signal/30 bg-signal/10 text-signal' : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'}`}
                        >
                            <LinkIcon size={12} />
                            {copied ? 'Copied' : 'Copy link'}
                        </button>
                        <button 
                            onClick={handleShare}
                            className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        >
                            <Share2 size={12} />
                            Share
                        </button>
                        {project.link && (
                            <a 
                                href={project.link} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/85"
                            >
                                Live site
                                <ArrowUpRight size={12} />
                            </a>
                        )}
                    </div>
                </div>

                {/* Subtitle / Intro Pitch */}
                {caseStudy.subtitle && (
                    <p className="text-lg leading-relaxed text-foreground sm:text-xl">
                        {caseStudy.subtitle}
                    </p>
                )}

                {/* Project Links & Core Info */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border/30">
                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1.5">
                        {techStack.map((tech, idx) => (
                            <span 
                                key={idx} 
                                className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-xs text-foreground"
                            >
                                {typeof tech === 'string' ? tech : tech.name}
                            </span>
                        ))}
                    </div>

                    <div className="flex gap-4">
                        {project.github && (
                            <a 
                                href={project.github} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <FiGithub className="size-4" />
                                Source code
                            </a>
                        )}
                        {project.link && (
                            <a 
                                href={project.link} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <Globe className="size-4" />
                                Live site
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Case Study Content Blocks Container */}
            <div className="space-y-12 sm:space-y-16">
                {blocks.length === 0 ? (
                  <div className="text-center space-y-3 py-12">
                    <p className="text-muted-foreground text-sm">{project.description}</p>
                  </div>
                ) : (
                  blocks.map((block) => {
                      if (block.type === 'text') {
                          return (
                              <section key={block.id} className="space-y-3 max-w-2xl mx-auto">
                                  {block.heading && (
                                      <h2 className="text-xl font-medium tracking-[-0.01em] text-foreground sm:text-2xl">
                                          {block.heading}
                                      </h2>
                                  )}
                                  {block.content && (
                                      <p className="text-base leading-relaxed text-muted-foreground">
                                          {renderMarkdown(block.content)}
                                      </p>
                                  )}
                              </section>
                          );
                      } else if (block.type === 'media') {
                          const isYoutube = block.mediaUrl?.includes("youtube.com") || block.mediaUrl?.includes("youtu.be") || block.mediaUrl?.includes("embed");
                          const isVimeo = block.mediaUrl?.includes("vimeo.com");

                          let videoSrc = block.mediaUrl;
                          if (block.mediaType === 'video') {
                              if (isYoutube) {
                                  let videoId = "";
                                  if (videoSrc.includes("/embed/")) {
                                      videoId = videoSrc.split("/embed/")[1]?.split("?")[0];
                                  } else if (videoSrc.includes("v=")) {
                                      videoId = videoSrc.split("v=")[1]?.split("&")[0];
                                  }
                                  if (videoId) {
                                      videoSrc = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&iv_load_policy=3`;
                                  }
                              } else if (isVimeo) {
                                  let videoId = "";
                                  if (videoSrc.includes("/video/")) {
                                      videoId = videoSrc.split("/video/")[1]?.split("?")[0];
                                  }
                                  if (videoId) {
                                      videoSrc = `https://player.vimeo.com/video/${videoId}?autoplay=1&muted=1&loop=1&background=1`;
                                  }
                              }
                          }

                          return (
                              <section key={block.id} className="space-y-3 w-full">
                                  <div className="overflow-hidden rounded-2xl border border-border bg-muted/30">
                                      {block.mediaType === 'video' ? (
                                          isYoutube || isVimeo ? (
                                              <div className="aspect-video w-full">
                                                  <iframe 
                                                      src={videoSrc}
                                                      className="w-full h-full"
                                                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                      allowFullScreen
                                                      title="Video showcase"
                                                  ></iframe>
                                              </div>
                                          ) : (
                                              <LazyVideo
                                                  src={block.mediaUrl}
                                                  className="w-full aspect-video"
                                              />
                                          )
                                      ) : (
                                          <img
                                              src={block.mediaUrl}
                                              alt={block.caption || "Showcase media"}
                                              className="w-full h-auto max-h-[600px] object-cover mx-auto"
                                              loading="lazy"
                                              decoding="async"
                                          />
                                      )}
                                  </div>
                                  {block.caption && (
                                      <p className="mx-auto max-w-xl text-center text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                          {block.caption}
                                      </p>
                                  )}
                              </section>
                          );
                      }
                      return null;
                  })
                )}
            </div>

            {/* Like and Interact Section */}
            <div className="mt-16 sm:mt-24 pt-10 border-t border-border/40 text-center flex flex-col items-center justify-center space-y-4">
                <h3 className="text-base font-medium text-foreground">Like this project?</h3>
                <button
                    onClick={handleLike}
                    disabled={liked}
                    className={`group flex items-center justify-center w-16 h-16 rounded-full border shadow-sm transition-all duration-300 ${liked ? 'bg-red-500/10 border-red-500 text-red-500 scale-105' : 'bg-background hover:bg-red-500/5 border-border hover:border-red-500/40 text-muted-foreground hover:text-red-500 active:scale-95'}`}
                    aria-label="Like project"
                >
                    <Heart className={`size-7 transition-transform ${liked ? 'fill-current animate-heart-beat' : 'group-hover:scale-110'}`} />
                </button>
                <div className="text-xs sm:text-sm text-muted-foreground font-medium">
                    {likesCount} {likesCount === 1 ? 'person liked' : 'people liked'} this project
                </div>
            </div>

            {/* CSS styles for specific heartbeat animations */}
            <style jsx global>{`
                @keyframes heartBeat {
                    0% { transform: scale(1); }
                    14% { transform: scale(1.3); }
                    28% { transform: scale(1); }
                    42% { transform: scale(1.3); }
                    70% { transform: scale(1); }
                }
                .animate-heart-beat {
                    animation: heartBeat 0.8s ease-in-out;
                }
            `}</style>
        </main>
    );
}
