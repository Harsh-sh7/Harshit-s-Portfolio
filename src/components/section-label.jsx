// Section headings read like paths, matching the ~/harshit wordmark.
// Plain-text labels type themselves out when scrolled into view.
export default function SectionLabel({ children, id, as: Tag = "h2", action }) {
    const typed = typeof children === "string";

    return (
        <div className="mb-5 flex items-baseline justify-between gap-4">
            <Tag id={id} data-type={typed ? "" : undefined} className="font-mono text-[13px] leading-5 text-foreground">
                <span className="text-muted-foreground">~/</span>
                {typed ? (
                    <span className="type-wrap">
                        <span className="type-text inline-block" style={{ "--n": children.length }}>{children}</span>
                        <span className="type-cursor" aria-hidden />
                    </span>
                ) : children}
            </Tag>
            {action}
        </div>
    );
}
