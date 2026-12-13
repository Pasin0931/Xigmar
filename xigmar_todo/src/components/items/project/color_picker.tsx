import { PROJECT_COLORS, type ProjectColor } from "@/lib/project-colors"

const options = [["", "transparent"], ...Object.entries(PROJECT_COLORS)]

// Color circles for the create and edit forms. Sends "" when no color is picked.
export default function ColorPicker({ color = null }: { color?: ProjectColor | null }) {
    return (
        <fieldset className="flex flex-col gap-2 text-sm font-medium">
            <legend className="mb-2">Color (optional)</legend>
            <div className="flex flex-wrap gap-2.5">
                {options.map(([name, hex]) => (
                    <label key={name} title={name || "none"} className="relative size-7 cursor-pointer">
                        <input
                            type="radio"
                            name="color"
                            value={name}
                            aria-label={name || "none"}
                            defaultChecked={name === (color ?? "")}
                            className="peer sr-only"
                        />
                        <span
                            aria-hidden
                            className="flex size-7 items-center justify-center rounded-full border border-border text-xs text-muted-foreground ring-offset-2 ring-offset-popover peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
                            style={{ backgroundColor: hex }}
                        >
                            {!name && "✕"}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}
