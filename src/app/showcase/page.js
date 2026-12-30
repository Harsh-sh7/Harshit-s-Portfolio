"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

function FolderIcon({ className }) {
    return (
        <svg
            viewBox="0 0 500 500"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path
                d="M487 423.762v-310.15c0-17.252-12.536-31.238-28-31.238H192C168 82.374 157.5 45 139 45H42c-15 0-28 7.252-28 25.102v353.66C14 441.014 26.536 455 42 455h417c15.464 0 28-13.986 28-31.238"
                fill="#3396d1"
            />
            <rect x={27} y={105} width={447} height={339} rx={28} fill="#fff" />
            <rect x={13} y={127} width={473} height={328} rx={28} fill="url(#a)" />
            <defs>
                <linearGradient
                    id="a"
                    x1={249.5}
                    y1={127}
                    x2={249.5}
                    y2={440.5}
                    gradientUnits="userSpaceOnUse"
                >
                    <stop stopColor="#b8e4ff" />
                    <stop offset={1} stopColor="#3396d1" />
                </linearGradient>
            </defs>
        </svg>
    );
}

export default function Showcase() {
    const router = useRouter();
    const [folders, setFolders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/admin/showcase?t=${Date.now()}`)
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    const virtualProjectsFolder = {
                        _id: "virtual-projects",
                        category: "Projects"
                    };
                    setFolders([virtualProjectsFolder, ...data.data]);
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    return (
        <main
            id="main"
            className='mx-auto min-h-[calc(100vh-5rem)] w-full max-w-3xl px-6 pb-16 pt-28 sm:pt-36'
        >
            <div className="mb-8">
                <h1 className='text-3xl font-medium tracking-[-0.02em] sm:text-4xl'>Showcase</h1>
                <p className='mt-2 text-[17px] text-muted-foreground'>
                    Every project, plus the things I make on the side.
                </p>
            </div>
            
            {loading ? (
                <div className="animate-pulse flex gap-4">
                    <div className="w-28 h-24 bg-muted rounded-md"></div>
                    <div className="w-28 h-24 bg-muted rounded-md"></div>
                </div>
            ) : (
                <div className='flex flex-wrap content-start text-foreground gap-4'>
                    {folders.map(folder => {
                        return (
                            <button
                                type="button"
                                key={folder.category}
                                onClick={() => router.push(`/showcase/${encodeURIComponent(folder.category)}`)}
                                className="group flex w-28 cursor-pointer select-none flex-col items-center gap-2 rounded-xl p-3 transition-colors hover:bg-muted"
                            >
                                <FolderIcon className='size-16 pointer-events-none' />
                                <span
                                    className="w-full truncate px-1 text-center text-[13px] text-muted-foreground group-hover:text-foreground"
                                >
                                    {folder.category}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </main>
    );
}