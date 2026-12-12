type AvatarProps = {
    name: string
}

// Each shape fills a 1x1 tile.
const SHAPES = [
    "M0 0H1L0 1Z",
    "M0 0L1 .5L0 1Z",
    "M.5 0L1 .5L.5 1L0 .5Z",
    "M0 0L.5 1L1 0Z",
    "M0 0H.5L0 .5ZM.5 .5H1L.5 1Z",
    "M0 0L1 .5V1H.5Z",
    "M.5 0L1 .5H.5ZM0 .5L.5 1H0Z",
    "M0 0H.5V.5H0ZM.5 .5H1V1H.5Z",
    "M0 0H1V1ZM0 .5L.5 1H0Z",
]

// Turns a name into a repeatable list of numbers.
function createPicker(name: string) {
    let hash = 2166136261
    for (const char of name) {
        hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619)
    }
    return (max: number) => {
        hash = Math.imul(hash ^ (hash >>> 15), 2246822519)
        hash = Math.imul(hash ^ (hash >>> 13), 3266489917)
        hash ^= hash >>> 16
        return (hash >>> 0) % max
    }
}

// A pattern made from the name. The same name always gives the same picture.
export default function Avatar({ name }: AvatarProps) {
    const pick = createPicker(name.trim())
    const color = `hsl(${pick(360)} 60% 35%)`
    const [corner, side, center] = [0, 1, 2].map(() => ({
        d: SHAPES[pick(SHAPES.length)],
        transform: `rotate(${pick(4) * 90} .5 .5)`,
    }))

    return (
        <svg
            aria-hidden
            viewBox="0 0 4 4"
            fill={color}
            className="size-9 shrink-0 rounded-full bg-white"
        >
            {/* Draw one quarter, then turn it around the middle. */}
            {[0, 90, 180, 270].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 2 2)`}>
                    <path {...corner} />
                    <g transform="translate(1 0)">
                        <path {...side} />
                    </g>
                    <g transform="matrix(0 1 1 0 0 1)">
                        <path {...side} />
                    </g>
                    <g transform="translate(1 1)">
                        <path {...center} />
                    </g>
                </g>
            ))}
        </svg>
    )
}
