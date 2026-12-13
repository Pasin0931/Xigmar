"use client"

import { Select } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"

import { PROJECT_COLORS, type ProjectColor } from "@/lib/project-colors"

export type Filter = "all" | "online" | "archive" | "no-color" | ProjectColor

const colors = Object.keys(PROJECT_COLORS) as ProjectColor[]

const labels = {
    all: "All",
    online: "Online",
    archive: "Archived",
    "no-color": "No color",
    ...Object.fromEntries(colors.map((color) => [color, color[0].toUpperCase() + color.slice(1)])),
} as Record<Filter, string>

// The text of one choice, with a circle in front if it is a color
function Label({ value }: { value: Filter }) {
    const hex = value in PROJECT_COLORS ? PROJECT_COLORS[value as ProjectColor] : null
    const has_circle = hex !== null || value === "no-color"

    return (
        <span className="flex items-center gap-2">
            {has_circle && (
                <span
                    aria-hidden
                    className="size-3 shrink-0 rounded-full border border-border"
                    style={{ backgroundColor: hex ?? "transparent" }}
                />
            )}
            {labels[value]}
        </span>
    )
}

function Item({ value }: { value: Filter }) {
    return (
        <Select.Item
            value={value}
            className="flex cursor-default items-center justify-between gap-4 rounded-[4px] px-2 py-1.5 text-sm outline-none select-none data-highlighted:bg-accent"
        >
            <Select.ItemText>
                <Label value={value} />
            </Select.ItemText>
            <Select.ItemIndicator>
                <Check aria-hidden className="size-3.5" />
            </Select.ItemIndicator>
        </Select.Item>
    )
}

type FilterSelectProps = {
    value: Filter
    onChange: (value: Filter) => void
}

export default function FilterSelect({ value, onChange }: FilterSelectProps) {
    const group_label = "px-2 pt-2 pb-1 text-xs text-muted-foreground"

    return (
        <Select.Root items={labels} value={value} onValueChange={(next) => next && onChange(next)}>
            <Select.Trigger
                aria-label="Filter projects"
                className="flex h-8 w-fit items-center gap-1.5 rounded-[4px] border border-input bg-popover px-2.5 text-sm outline-none select-none hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
                <Select.Value>{(current: Filter) => <Label value={current} />}</Select.Value>
                <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
            </Select.Trigger>
            <Select.Portal>
                <Select.Positioner side="bottom" align="start" sideOffset={6} alignItemWithTrigger={false} className="z-50">
                    <Select.Popup className="max-h-(--available-height) min-w-36 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none">
                        <Item value="all" />
                        <Select.Group>
                            <Select.GroupLabel className={group_label}>Status</Select.GroupLabel>
                            <Item value="online" />
                            <Item value="archive" />
                        </Select.Group>
                        <Select.Group>
                            <Select.GroupLabel className={group_label}>Color</Select.GroupLabel>
                            {colors.map((color) => (
                                <Item key={color} value={color} />
                            ))}
                            <Item value="no-color" />
                        </Select.Group>
                    </Select.Popup>
                </Select.Positioner>
            </Select.Portal>
        </Select.Root>
    )
}
