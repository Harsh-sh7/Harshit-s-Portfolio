'use client'

import React, { useEffect, useState } from 'react'

// A short, curated list. The old random-quote API returned Title Cased text
// ("Isn'T It Strange...") and quotes that had nothing to do with building.
const QUOTES = [
    { text: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds' },
    { text: 'Make it work, make it right, make it fast.', author: 'Kent Beck' },
    { text: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra' },
    { text: 'First, solve the problem. Then, write the code.', author: 'John Johnson' },
    { text: 'Programs must be written for people to read, and only incidentally for machines to execute.', author: 'Harold Abelson' },
]

export default function Quote() {
    const [quote, setQuote] = useState(QUOTES[0]);

    // Rotate per visit, chosen after mount so server and client HTML match
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- random pick must happen after hydration
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }, []);

    return (
        <figure data-reveal className="mt-16 border-l-2 border-signal/60 pl-4">
            <blockquote className="text-[15px] leading-relaxed text-foreground">{quote.text}</blockquote>
            <figcaption className="mt-1.5 font-mono text-xs text-muted-foreground">— {quote.author}</figcaption>
        </figure>
    )
}
