// Rolls each digit into place like a mechanical counter. Pure CSS: the strip
// already sits on the final digit, so the server HTML and reduced-motion
// visitors see the real number.
const STRIP = [..."01234567890123456789"];

export default function Odometer({ value, delay = 0, className = "" }) {
    const text = String(value);
    let digitIndex = 0;

    return (
        <span className={className}>
            <span className="sr-only">{text}</span>
            <span className="odo" aria-hidden>
                {[...text].map((ch, i) => {
                    if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
                    const idx = digitIndex++;
                    return (
                        <span key={i} className="odo-win">
                            <span
                                className="odo-col"
                                style={{ "--v": Number(ch), "--i": idx, "--delay": `${delay}ms` }}
                            >
                                {STRIP.map((d, j) => <span key={j}>{d}</span>)}
                            </span>
                        </span>
                    );
                })}
            </span>
        </span>
    );
}
