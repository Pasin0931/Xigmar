import Image from "next/image"
import { CalendarDays, House, ListTodo, NotebookPen } from "lucide-react"

import appIcon from "@/app/icon.png"
import { Button } from "@/components/ui/button"

const items = [
    { label: "Home", icon: House },
    { label: "Tasks", icon: ListTodo },
    { label: "Agenda", icon: CalendarDays },
    { label: "Notes", icon: NotebookPen },
]

export default function Sidebar() {
    return (
        <aside className="flex h-screen w-full flex-col border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground">
            <div className="mb-4 flex items-center gap-2.5 px-2">
                <Image src={appIcon} alt="" width={32} height={32} />
                <span className="font-heading text-lg font-semibold tracking-wide">
                    Xigmar
                </span>
            </div>
            <nav aria-label="Main" className="flex flex-col gap-1">
                {items.map(({ label, icon: Icon }) => (
                    <Button
                        key={label}
                        variant="ghost"
                        size="lg"
                        className="w-full justify-start"
                    >
                        <Icon data-icon="inline-start" aria-hidden />
                        {label}
                    </Button>
                ))}
            </nav>
        </aside>
    )
}
