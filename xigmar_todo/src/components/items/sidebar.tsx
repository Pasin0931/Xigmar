"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { CalendarDays, FolderKanban, House, NotebookPen } from "lucide-react"

import appIcon from "@/app/icon.png"
import Profile from "@/components/items/profile"

import { Button } from "@/components/ui/button"

const items = [
    { label: "Home", icon: House, folder: "/home" },
    { label: "Projects", icon: FolderKanban, folder: "/projects" },
    { label: "Agenda", icon: CalendarDays, folder: "/agenda" },
    { label: "Notes", icon: NotebookPen, folder: "/notes" },
]

type User = { id: string; name: string; email: string }

export default function Sidebar() {
    const router = useRouter()

    const [user, setUser] = useState<User | null>(null)

    useEffect(() => {
        async function loadUser() {
            try {
                const res = await fetch("/api/auth/user")
                if (res.ok) setUser(await res.json())
            } catch (error) {
                console.error("Could not load user", error)
            }
        }
        loadUser()
    }, [])

    async function handleLogout() {
        try {
            if (!confirm("Do you want to logout ?")) {
                return
            }
            const res = await fetch("/api/auth/logout", { method: "POST" })
            if (!res.ok) throw new Error(`Logout failed: ${res.status}`)
            router.replace("/")
        } catch (error) {
            alert("Error while logging out")
            console.error("Could not log out", error)
        }
    }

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
                {user ? (
                    <Profile fullName={user.name} email={user.email} onLogout={handleLogout} />
                ) : (
                    <Profile fullName="..." email="..." />
                )}
            </div>
        </aside>
    )
}
