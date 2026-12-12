"use client"

import { Menu } from "@base-ui/react/menu"
import { ChevronsUpDown, LogOut } from "lucide-react"

type ProfileProps = {
    fullName: string
    email: string
    onLogout?: () => void
}

export default function Profile({ fullName, email, onLogout }: ProfileProps) {
    return (
        <section
            aria-label="Profile"
            className="border-t border-sidebar-border pt-3"
        >
            <Menu.Root>
                <Menu.Trigger className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors outline-none select-none hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-sidebar-accent">
                    {/* Empty avatar placeholder */}
                    <span
                        aria-hidden
                        className="size-9 shrink-0 rounded-full border-2 border-muted-foreground/50"
                    />
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium" title={fullName}>
                            {fullName}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground" title={email}>
                            {email}
                        </span>
                    </span>
                    <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </Menu.Trigger>
                <Menu.Portal>
                    <Menu.Positioner side="top" align="start" sideOffset={8} className="z-50">
                        <Menu.Popup className="w-(--anchor-width) min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none">
                            <Menu.Item
                                onClick={onLogout}
                                className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-destructive outline-none select-none data-highlighted:bg-destructive/10"
                            >
                                <LogOut aria-hidden className="size-4" />
                                Log out
                            </Menu.Item>
                        </Menu.Popup>
                    </Menu.Positioner>
                </Menu.Portal>
            </Menu.Root>
        </section>
    )
}
