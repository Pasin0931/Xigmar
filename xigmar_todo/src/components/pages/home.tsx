"use client"

import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import Link from "next/link"
import { CalendarDays, FolderKanban, ListTodo, NotebookPen } from "lucide-react"

import Loading from "@/components/items/loading"
import { Card } from "@/components/ui/card"
import { AGENDA_TAGS, type AgendaTag } from "@/lib/agenda-tags"

type TaskProps = {
    id: string
    title: string
    status: "pending" | "todo" | "inprogress"
    due_date: string | null
    project_id: string
    project: { title: string }
}

type HomeProps = {
    name: string
    counts: { projects: number; tasks: number; agendas: number; notes: number }
    tasks: TaskProps[]
    agendas: { id: string; title: string; tag: AgendaTag; start: string; end: string }[] // start and end are the same for 1 day
    notes: { id: string; title: string }[]
}

const UPCOMING_DAYS = 5
const AT_RISK_DAYS = 2

// 0 is today, 1 is tomorrow, -1 is yesterday
function days_left(date: string) {
    const now = new Date()
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    return (new Date(date).setUTCHours(0, 0, 0, 0) - today) / (24 * 60 * 60 * 1000)
}

// "Today", "in 2 days" or "2 days ago"
function format_days_left(date: string) {
    const days = days_left(date)
    if (days === 0) return "Today"
    const count = `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"}`
    return days > 0 ? `in ${count}` : `${count} ago`
}

function format_date(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
}

// "21 Dec", "21 – 23 Dec" or "30 Dec – 2 Jan"
function format_range(start: string, end: string) {
    if (start === end) return format_date(start)
    const same_month = start.slice(0, 7) === end.slice(0, 7)
    return `${same_month ? new Date(start).getUTCDate() : format_date(start)} – ${format_date(end)}`
}

// Earliest date first, no date last
function by_due_date(a: TaskProps, b: TaskProps) {
    return (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999")
}

export default function Home() {
    const [data, setData] = useState<HomeProps | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const load_home = async () => {
            try {
                const res = await fetch("/api/home/read")
                if (!res.ok) throw new Error(`Read home failed: ${res.status}`)
                setData(await res.json())
            } catch (error) {
                console.error(error)
                alert("Error while loading home !")
            } finally {
                setLoading(false)
            }
        }
        load_home()
    }, [])

    const tasks = [...(data?.tasks ?? [])].sort(by_due_date)
    const overdue = tasks.filter((task) => task.due_date && days_left(task.due_date) < 0)
    const at_risk = tasks.filter((task) => task.due_date && days_left(task.due_date) >= 0 && days_left(task.due_date) <= AT_RISK_DAYS)
    const pending = tasks.filter((task) => task.status === "pending")
    const upcoming = (data?.agendas ?? []).filter((agenda) => days_left(agenda.end) >= 0 && days_left(agenda.start) <= UPCOMING_DAYS)
    const notes = data?.notes ?? []

    const counts = [
        { name: "Projects", count: data?.counts.projects, href: "/projects", icon: FolderKanban },
        { name: "Tasks", count: data?.counts.tasks, href: "/projects", icon: ListTodo },
        { name: "Agenda", count: data?.counts.agendas, href: "/agenda", icon: CalendarDays },
        { name: "Notes", count: data?.counts.notes, href: "/notes", icon: NotebookPen },
    ]

    const show_row = (key: string, href: string, title: string, detail?: string, date?: string | null, date_color = "text-[#22C55E]", tag?: AgendaTag, when?: string | null) => (
        <Link
            key={key}
            href={href}
            className="flex shrink-0 items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
            <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{title}</span>
                {detail && <span className="block truncate text-xs text-muted-foreground">{detail}</span>}
            </span>
            {tag && <span className="w-16 shrink-0 text-center text-xs font-semibold" style={{ color: AGENDA_TAGS[tag].color }}>{AGENDA_TAGS[tag].label}</span>}
            {/* With a tag, this side is as wide as the title so the tag stays in the middle. Set widths line up the rows. */}
            {date && (
                <span className={`flex gap-3 text-xs whitespace-nowrap ${tag ? "flex-1 justify-end" : "shrink-0"} ${date_color}`}>
                    {when && (
                        <span className="flex flex-1 justify-center">
                            <span className="min-w-18 text-muted-foreground">{when}</span>
                        </span>
                    )}
                    <span className={`shrink-0 text-right ${tag ? "min-w-24" : "min-w-11"}`}>{date}</span>
                </span>
            )}
        </Link>
    )

    const show_task = (task: TaskProps, date_color?: string) =>
        show_row(
            task.id,
            `/projects/${task.project_id}`,
            task.title,
            task.project.title,
            task.due_date && format_date(task.due_date),
            date_color,
            undefined,
            task.due_date && format_days_left(task.due_date)
        )

    const show_agenda = (agenda: HomeProps["agendas"][number]) => {
        const is_today = days_left(agenda.start) <= 0 // ended ones are already filtered out
        // Already started: open the agenda page on today instead of the first day
        const href = is_today ? "/agenda" : `/agenda?day=${agenda.start}`
        return show_row(agenda.id, href, agenda.title, undefined, format_range(agenda.start, agenda.end), undefined, agenda.tag, is_today ? "Today" : format_days_left(agenda.start))
    }

    const show_block = (title: string, label: string, rows: ReactNode[], empty: string, className: string, title_color = "") => (
        <Card className={`flex max-h-80 min-h-0 flex-col gap-0 py-0 lg:max-h-none ${className}`}>
            <div className="flex items-center justify-between gap-2 border-b border-border bg-muted px-4 py-2.5 text-sm font-semibold">
                <h2 className="min-w-0 truncate">
                    <span className={title_color}>{title}</span>
                    <span className="ml-2 text-xs font-normal text-muted-foreground">({label})</span>
                </h2>
                {data && <span className="text-muted-foreground">{rows.length}</span>}
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3 [scrollbar-width:none]">
                {data && rows.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">{empty}</p>}
                {rows}
            </div>
        </Card>
    )

    if (loading) return <Loading />

    return (
        <div className="flex min-h-full flex-col gap-6 md:h-full">
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold text-[#22C55E]">Home</h1>
                {data && (
                    <p className="min-w-0 truncate text-lg font-medium">
                        Welcome, <span className="text-[#22C55E]">{data.name}</span>
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
                {counts.map(({ name, count, href, icon: Icon }) => (
                    <Link key={name} href={href} className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <Card className="flex flex-row items-center justify-between p-4 transition-colors hover:bg-accent">
                            <div>
                                <p className="text-sm text-muted-foreground">{name}</p>
                                <p className="text-2xl font-semibold">{count ?? "-"}</p>
                            </div>
                            <Icon aria-hidden className="size-6 text-[#22C55E]" />
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-6 lg:grid-rows-[repeat(2,minmax(11rem,1fr))]">
                {show_block("Overdue tasks", "past due date", overdue.map((task) => show_task(task, "text-destructive")), "Nothing overdue.", "lg:col-span-2", "text-destructive")}
                {show_block("At-Risk tasks", `due in ${AT_RISK_DAYS} days`, at_risk.map((task) => show_task(task, "text-destructive")), "Nothing at risk.", "lg:col-span-2", "text-destructive")}
                {show_block("Pending tasks", "not started", pending.map((task) => show_task(task)), "No pending tasks.", "lg:col-span-2")}
                {show_block("Upcoming agenda", `today and next ${UPCOMING_DAYS} days`, upcoming.map(show_agenda), `Nothing today or in the next ${UPCOMING_DAYS} days.`, "lg:col-span-3")}
                {show_block("Priority notes", "starred", notes.map((note) => show_row(note.id, "/notes", note.title)), "No priority notes.", "lg:col-span-3")}
            </div>
        </div>
    )
}
