'use client'

import React, { useState, useEffect, useRef } from 'react'
import Odometer from './motion/odometer'
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

// One hue, five steps: the accent carries the chart
const levelColors = {
    NONE: "bg-foreground/[0.06]",
    FIRST_QUARTILE: "bg-signal/30",
    SECOND_QUARTILE: "bg-signal/55",
    THIRD_QUARTILE: "bg-signal/80",
    FOURTH_QUARTILE: "bg-signal",
}

const MIN_CELL = 10
const CELL_GAP = 3

const dateLabel = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function GithubCalendar({ username }) {
    const [calendarData, setCalendarData] = useState(null)
    const [failed, setFailed] = useState(false)
    const scrollRef = useRef(null)

    useEffect(() => {
        fetch(`/api/github-contributions?username=${encodeURIComponent(username)}`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch contributions');
                return res.json();
            })
            .then(data => {
                if (data?.weeks?.length) setCalendarData(data);
                else setFailed(true);
            })
            .catch(() => setFailed(true));
    }, [username]);

    // On narrow screens show the most recent weeks first
    useEffect(() => {
        if (calendarData && scrollRef.current) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
    }, [calendarData]);

    if (failed) return null;

    if (!calendarData) {
        return <div className="h-[132px] w-full animate-pulse rounded-2xl bg-muted" aria-busy="true" />
    }

    const weeks = calendarData.weeks
    const total = calendarData.totalContributions || 0
    const minGridWidth = weeks.length * (MIN_CELL + CELL_GAP)

    // Month labels: placed at the first week whose first day starts a new month
    const months = []
    weeks.forEach((week, i) => {
        const d = new Date(`${week.contributionDays[0].date}T00:00:00`)
        const label = d.toLocaleString('en-US', { month: 'short' })
        if (i === 0 || label !== months[months.length - 1]?.label) months.push({ label, index: i })
    })
    // Drop a first label that would collide with the second
    if (months.length > 1 && months[1].index - months[0].index < 3) months.shift()

    const activeDays = weeks.reduce((n, w) => n + w.contributionDays.filter(d => d.contributionCount > 0).length, 0)

    return (
        <div data-observe className="surface p-4 sm:p-5">
            <div className="mb-4 flex items-baseline justify-between gap-4">
                <p className="text-sm text-foreground">
                    <Odometer value={total.toLocaleString('en-US')} delay={150} className="font-mono text-xl font-medium tabular-nums tracking-tight" />
                    <span className="ml-2 text-muted-foreground">contributions in the last year</span>
                </p>
                <p className="hidden font-mono text-xs text-muted-foreground sm:block">{activeDays} active days</p>
            </div>

            <div
                ref={scrollRef}
                className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
                <div style={{ minWidth: `${minGridWidth}px` }}>
                    <div className="relative h-4">
                        {months.map((m) => (
                            <span
                                key={`${m.label}-${m.index}`}
                                className="absolute font-mono text-[11px] leading-4 text-muted-foreground"
                                style={{ left: `${(m.index / weeks.length) * 100}%` }}
                            >
                                {m.label}
                            </span>
                        ))}
                    </div>

                    <div className="mt-2 flex w-full gap-[3px]" role="img" aria-label={`${total} GitHub contributions in the last year`}>
                        {weeks.map((week, weekIndex) => (
                            <div key={weekIndex} className="flex flex-1 flex-col gap-[3px]">
                                {week.contributionDays.map((day, dayIndex) => (
                                    <Tooltip key={day.date}>
                                        <TooltipTrigger asChild>
                                            <div
                                                className={`cal-cell aspect-square w-full rounded-[3px] ${levelColors[day.contributionLevel]}`}
                                                style={{ '--w': weekIndex, '--day': dayIndex }}
                                            />
                                        </TooltipTrigger>
                                        <TooltipContent side="top" sideOffset={4} className="px-2 py-1.5 text-xs">
                                            <span className="font-medium tabular-nums">{day.contributionCount}</span>{' '}
                                            {day.contributionCount === 1 ? 'contribution' : 'contributions'} on {dateLabel(day.date)}
                                        </TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[11px] text-muted-foreground">
                <span>Less</span>
                {Object.values(levelColors).map((color, i) => (
                    <span key={i} className={`size-[10px] rounded-[3px] ${color}`} />
                ))}
                <span>More</span>
            </div>
        </div>
    )
}
