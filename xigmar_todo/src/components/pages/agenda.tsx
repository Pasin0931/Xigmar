"use client"

import { useState, useSyncExternalStore } from "react"
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

type AgendaProps = {
    id: string
    title: string
    description: string | null
    status: "active" | "canceled"
    due_date: string
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const UPCOMING_DAYS = 5

// Date to "2026-12-13"
function to_key(date: Date) {
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${date.getFullYear()}-${month}-${day}`
}

function from_key(key: string) {
    const [year, month, day] = key.split("-").map(Number)
    return new Date(year, month - 1, day)
}

// TODO: replace with data from the API
function sample_agendas(today: string): AgendaProps[] {
    const later = from_key(today)
    later.setDate(later.getDate() + 3)

    return [
        { id: "1", title: "Team meeting", description: "Talk about the new design", status: "active", due_date: today },
        { id: "2", title: "Gym", description: null, status: "canceled", due_date: today },
        { id: "3", title: "Dentist", description: "Bring the insurance card", status: "active", due_date: to_key(later) },
    ]
}

const subscribe = () => () => {}

export default function Agenda() {
    // Today is only known in the browser, so it is null on the server
    const today = useSyncExternalStore(subscribe, () => to_key(new Date()), () => null)

    const [pickedDay, setPickedDay] = useState<string | null>(null)
    const [pickedMonth, setPickedMonth] = useState<Date | null>(null)

    if (!today) return null

    const selected = pickedDay ?? today
    const shown = pickedMonth ?? from_key(today)
    const year = shown.getFullYear()
    const month = shown.getMonth()

    const first_weekday = new Date(year, month, 1).getDay()
    const days = Array.from({ length: 42 }, (_, index) => new Date(year, month, 1 - first_weekday + index))

    const agendas = sample_agendas(today)
    const selected_agendas = agendas.filter((agenda) => agenda.due_date === selected)

    const last_day = from_key(today)
    last_day.setDate(last_day.getDate() + UPCOMING_DAYS)
    const last_key = to_key(last_day)

    const upcoming_agendas = agendas
        .filter((agenda) => agenda.due_date > today && agenda.due_date <= last_key && agenda.status === "active")
        .sort((a, b) => a.due_date.localeCompare(b.due_date))

    const go_to_day = (key: string) => {
        setPickedDay(key)
        setPickedMonth(from_key(key))
    }

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold text-[#22C55E]">Your Agenda</h1>
                <div className="flex items-center gap-2">
                    <Button variant="secondary" onClick={() => go_to_day(today)}>Today</Button>
                    <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setPickedMonth(new Date(year, month - 1, 1))}>
                        <ChevronLeft aria-hidden />
                    </Button>
                    <p className="w-36 text-center font-medium">
                        {shown.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                    </p>
                    <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setPickedMonth(new Date(year, month + 1, 1))}>
                        <ChevronRight aria-hidden />
                    </Button>
                </div>
            </div>

            <div className="flex min-h-0 flex-1 gap-5">
                <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card">
                    <div className="grid grid-cols-7 bg-[#22C55E] text-black">
                        {WEEKDAYS.map((weekday) => (
                            <p key={weekday} className="truncate px-1 py-2 text-center text-xs font-bold uppercase">{weekday}</p>
                        ))}
                    </div>

                    <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6 gap-px bg-border">
                        {days.map((date) => {
                            const key = to_key(date)
                            const weekday = date.getDay()
                            const is_weekend = weekday === 0 || weekday === 6
                            const is_other_month = date.getMonth() !== month
                            const day_agendas = agendas.filter((agenda) => agenda.due_date === key)

                            let number_color = is_weekend ? "text-[#22C55E]" : ""
                            if (is_other_month) number_color = "text-muted-foreground/40"
                            if (key === today) number_color = "bg-[#22C55E] text-black"

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    aria-pressed={key === selected}
                                    aria-label={`${date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, ${day_agendas.length} agenda`}
                                    onClick={() => setPickedDay(key)}
                                    className="relative flex min-h-0 min-w-0 flex-col gap-1 overflow-hidden bg-card p-1.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:ring-2 aria-pressed:ring-[#22C55E] aria-pressed:ring-inset"
                                >
                                    <span className={`relative flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${number_color}`}>
                                        {date.getDate()}
                                    </span>
                                    {day_agendas.slice(0, 2).map((agenda) => (
                                        <span
                                            key={agenda.id}
                                            className={`relative w-full truncate rounded-[4px] bg-[#22C55E]/15 px-1 text-xs ${agenda.status === "canceled" ? "line-through opacity-50" : ""}`}
                                        >
                                            {agenda.title}
                                        </span>
                                    ))}
                                    {day_agendas.length > 2 && (
                                        <span className="relative px-1 text-xs text-muted-foreground">+{day_agendas.length - 2} more</span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="flex w-72 shrink-0 flex-col gap-5">
                    <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0">
                        <div className="flex items-center justify-between gap-2 border-b border-border bg-muted px-4 py-2.5">
                            <h2 className="text-sm font-semibold">
                                {from_key(selected).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                            </h2>
                            <Button size="sm">
                                <Plus data-icon="inline-start" aria-hidden />
                                Add
                            </Button>
                        </div>

                        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3 [scrollbar-width:none]">
                            {selected_agendas.length === 0 && (
                                <p className="py-6 text-center text-sm text-muted-foreground">Nothing on this day.</p>
                            )}

                            {selected_agendas.map((agenda) => (
                                <div key={agenda.id} className="flex shrink-0 flex-col gap-1 rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/10 p-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="min-w-0 pt-0.5 text-sm font-medium break-words">{agenda.title}</h3>
                                        <div className="flex shrink-0">
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                className="hover:bg-transparent hover:opacity-70 dark:hover:bg-transparent"
                                                aria-label={`Edit ${agenda.title}`}
                                            >
                                                <Pencil aria-hidden />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                className="text-destructive hover:bg-transparent hover:text-destructive hover:opacity-70 dark:hover:bg-transparent"
                                                aria-label={`Delete ${agenda.title}`}
                                            >
                                                <Trash2 aria-hidden />
                                            </Button>
                                        </div>
                                    </div>
                                    {agenda.description && <p className="text-xs break-words text-muted-foreground">{agenda.description}</p>}
                                    {agenda.status === "canceled" && <p className="text-xs font-semibold text-destructive">Canceled</p>}
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0">
                        <h2 className="border-b border-border bg-muted px-4 py-3 text-sm font-semibold">Upcoming</h2>

                        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3 [scrollbar-width:none]">
                            {upcoming_agendas.length === 0 && (
                                <p className="py-6 text-center text-sm text-muted-foreground">Nothing coming up.</p>
                            )}

                            {upcoming_agendas.map((agenda) => (
                                <button
                                    key={agenda.id}
                                    type="button"
                                    onClick={() => go_to_day(agenda.due_date)}
                                    className="flex shrink-0 items-center justify-between gap-3 rounded-lg border border-border p-3 text-left text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span className="min-w-0 truncate font-medium">{agenda.title}</span>
                                    <span className="shrink-0 text-xs text-[#22C55E]">
                                        {from_key(agenda.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
