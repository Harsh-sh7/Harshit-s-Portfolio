// A number whose digits roll to each new value, like a flip counter. Columns
// are keyed from the right, so 987 → 1012 keeps the ones, tens and hundreds
// rolling and only adds the new thousands digit. With reduced motion the
// digits simply change.
const DIGITS = [..."0123456789"];

export default function RollingNumber({ value, className = "" }) {
    const text = String(value);
    const chars = [...text];

    return (
        <span className={className}>
            <span className="sr-only">{text}</span>
            <span className="roll" aria-hidden>
                {chars.map((ch, i) => {
                    const place = chars.length - i;
                    if (!/\d/.test(ch)) return <span key={`c${place}`}>{ch}</span>;
                    return (
                        <span key={place} className="roll-win">
                            <span className="roll-col" style={{ "--v": Number(ch) }}>
                                {DIGITS.map((d) => <span key={d}>{d}</span>)}
                            </span>
                        </span>
                    );
                })}
            </span>
        </span>
    );
}
