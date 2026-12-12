"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { CalendarDays, House, ListTodo, NotebookPen } from "lucide-react"

import appIcon from "@/app/icon.png"
import Profile from "@/components/items/profile"

import { Button } from "@/components/ui/button"

const items = [
    { label: "Home", icon: House, folder: "/home" },
    { label: "Tasks", icon: ListTodo, folder: "/tasks" },
    { label: "Agenda", icon: CalendarDays, folder: "/agenda" },
    { label: "Notes", icon: NotebookPen, folder: "/notes" },
]

const user = { fullName: "Jhon Doe", email: "example@gmail.com" }

export default function Sidebar() {
    const router = useRouter()

    return (
        <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground">
            <div className="mb-4 flex items-center gap-2.5 px-2">
                <Image src={appIcon} alt="" width={32} height={32} />
                <span className="font-heading text-lg font-semibold tracking-wide">
                    Xigmar
                </span>
            </div>
            <nav aria-label="Main" className="flex flex-col gap-1">
                {items.map(({ label, icon: Icon, folder }) => (
                    <Button
                        key={label}
                        variant="ghost"
                        size="lg"
                        className="w-full justify-start"
                        onClick={() => router.push(folder)}
                    >
                        <Icon data-icon="inline-start" aria-hidden />
                        {label}
                    </Button>
                ))}
            </nav>
            <div className="mt-auto">
                <Profile fullName={user.fullName} email={user.email} />
            </div>
        </aside>
    )
}
