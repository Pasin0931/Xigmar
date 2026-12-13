"use client"

import { useRef, useState } from "react"
import { Tooltip } from "@base-ui/react/tooltip"

export default function Description({ text }: { text: string }) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLParagraphElement>(null)

    function handleOpenChange(nextOpen: boolean) {
        const element = ref.current
        const isCut = element !== null && element.scrollHeight > element.clientHeight
        setOpen(nextOpen && isCut)
    }

    return (
        <Tooltip.Root open={open} onOpenChange={handleOpenChange}>
            <Tooltip.Trigger
                delay={200}
                render={<p ref={ref} className="line-clamp-2 text-xs break-words text-muted-foreground" />}
            >
                {text}
            </Tooltip.Trigger>
            <Tooltip.Portal>
                <Tooltip.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
                    <Tooltip.Popup className="max-w-64 rounded-lg border border-border bg-popover px-3 py-2 text-xs break-words text-popover-foreground shadow-md">
                        {text}
                    </Tooltip.Popup>
                </Tooltip.Positioner>
            </Tooltip.Portal>
        </Tooltip.Root>
    )
}
