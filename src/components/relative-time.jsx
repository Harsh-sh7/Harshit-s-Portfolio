"use client"

import React, { useEffect, useState } from 'react'

// Harshit's local time, and whether the visitor shares the time zone
export default function RelativeTime({ className = '' }) {
    const [times, setTimes] = useState(null)

    useEffect(() => {
        const update = () => {
            const ist = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Kolkata',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
            }).format(new Date())
            const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
            const same = ['Asia/Kolkata', 'Asia/Calcutta'].includes(zone)
            setTimes({ ist, note: same ? '// same time zone' : '// IST' })
        }
        update()
        const id = setInterval(update, 30000)
        return () => clearInterval(id)
    }, [])

    // Reserve the width so the row does not shift once the time appears
    if (!times) return <span className={`inline-block w-24 ${className}`} aria-hidden />

    return (
        <span className={`inline-flex items-baseline gap-2 ${className}`}>
            <span className="tabular-nums text-foreground">{times.ist}</span>
            <span className="font-mono text-xs text-muted-foreground">{times.note}</span>
        </span>
    )
}
