"use client"

import { Suspense, useEffect, useState } from "react"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { Dialog } from "@base-ui/react/dialog"
import { CalendarDays, FolderKanban, House, Menu, NotebookPen, X } from "lucide-react"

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

// Reads the URL to highlight the current page, so it must sit inside <Suspense>
function NavButtons({ onGo }: { onGo: (folder: string) => void }) {
    const pathname = usePathname()
    return <NavList onGo={onGo} current={pathname} />
}

function NavList({ onGo, current }: { onGo: (folder: string) => void; current: string | null }) {
    return (
        <nav aria-label="Main" className="flex flex-col gap-1">
            {items.map(({ label, icon: Icon, folder }) => (
                <Button
                    key={label}
                    variant={current?.startsWith(folder) ? "secondary" : "ghost"}
                    size="lg"
                    className="w-full justify-start"
                    onClick={() => onGo(folder)}
                >
                    <Icon data-icon="inline-start" aria-hidden />
                    {label}
                </Button>
            ))}
        </nav>
    )
}

export default function Sidebar() {
    const router = useRouter()

    const [menuOpen, setMenuOpen] = useState(false)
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

    const logo = (
        <div className="flex items-center gap-2.5 px-2">
            <Image src={appIcon} alt="" width={32} height={32} />
            <span className="font-heading text-lg font-semibold tracking-wide">
                Xigmar
            </span>
        </div>
    )

    function go(folder: string) {
        setMenuOpen(false)
        router.push(folder)
    }

    // Same content for the desktop sidebar and the phone menu
    const content = (
        <>
            <Suspense fallback={<NavList onGo={go} current={null} />}>
                <NavButtons onGo={go} />
            </Suspense>
            <div className="mt-auto">
                {user ? (
                    <Profile fullName={user.name} email={user.email} onLogout={handleLogout} />
                ) : (
                    <Profile fullName="..." email="..." />
                )}
            </div>
        </>
    )

    return (
        <>
            {/* Desktop: always shown on the left */}
            <aside className="hidden h-dvh w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground md:flex">
                <div className="mb-4">{logo}</div>
                {content}
            </aside>

            {/* Phone: top bar with a menu button */}
            <header className="flex shrink-0 items-center justify-between border-b border-sidebar-border bg-sidebar px-2 py-2 text-sidebar-foreground md:hidden">
                {logo}
                <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                    <Dialog.Trigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
                        <Menu aria-hidden />
                    </Dialog.Trigger>
                    <Dialog.Portal>
                        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
                        <Dialog.Popup className="fixed inset-y-0 left-0 z-50 flex w-64 max-w-[80vw] flex-col border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground outline-none transition-transform data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
                            <Dialog.Title className="sr-only">Menu</Dialog.Title>
                            <div className="mb-4 flex items-center justify-between">
                                {logo}
                                <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Close menu" />}>
                                    <X aria-hidden />
                                </Dialog.Close>
                            </div>
                            {content}
                        </Dialog.Popup>
                    </Dialog.Portal>
                </Dialog.Root>
            </header>
        </>
    )
}
