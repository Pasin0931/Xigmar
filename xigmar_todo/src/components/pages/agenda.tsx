"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import type { FormEvent } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Ban, ChevronLeft, ChevronRight, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react"

import Loading from "@/components/items/loading"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { groupAgendas, MAX_AGENDA_DAYS, placeAgendas } from "@/lib/agenda-runs"
import { AGENDA_TAGS, isAgendaTag, type AgendaTag } from "@/lib/agenda-tags"

type AgendaProps = {
    id: string
    title: string
    description: string | null
    status: "active" | "canceled"
    due_date: string
    tag: AgendaTag
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const UPCOMING_DAYS = 5
const LANES = [0, 1, 2] // agenda rows shown in each calendar day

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

// The API sends "2026-12-13T00:00:00.000Z", the calendar only needs "2026-12-13"
function to_agenda(agenda: AgendaProps): AgendaProps {
    return { ...agenda, due_date: agenda.due_date.slice(0, 10) }
}

const subscribe = () => () => {}

function is_day(key: string) {
    return /^\d{4}-\d{2}-\d{2}$/.test(key) && to_key(from_key(key)) === key
}

export default function Agenda({ day }: { day?: string }) {
    // Today is only known in the browser, so it is null on the server
    const today = useSyncExternalStore(subscribe, () => to_key(new Date()), () => null)

    const [pickedDay, setPickedDay] = useState<string | null>(null)
    const [pickedMonth, setPickedMonth] = useState<Date | null>(null)

    const [agendas, setAgendas] = useState<AgendaProps[]>([])
    const [loading, setLoading] = useState(true)
    const [editAgenda, setEditAgenda] = useState<AgendaProps | null>(null) // null = adding a new one
    const [formOpen, setFormOpen] = useState(false)
    const [multiple, setMultiple] = useState(false) // add to one day or multiple days
    const [startDate, setStartDate] = useState("")
    const [stopDate, setStopDate] = useState("")
    const [saving, setSaving] = useState(false)
    const [clearOpen, setClearOpen] = useState(false)
    const [clearing, setClearing] = useState(false)
    const [clearFrom, setClearFrom] = useState("")
    const [clearTo, setClearTo] = useState("")

    useEffect(() => {
        const load_agendas = async () => {
            try {
                const res = await fetch("/api/agenda/read")
                if (!res.ok) throw new Error(`Read agendas failed: ${res.status}`)
                const data: AgendaProps[] = await res.json()
                setAgendas(data.filter((agenda) => agenda.due_date).map(to_agenda))
            } catch (error) {
                console.error(error)
                alert("Error while loading agendas !")
            } finally {
                setLoading(false)
            }
        }
        load_agendas()
    }, [])

    // Next.js keeps this page's state after leaving it, so forget the picked day for the next visit
    useEffect(() => {
        return () => {
            setPickedDay(null)
            setPickedMonth(null)
        }
    }, [])

    if (!today || loading) return <Loading />

    const start_day = day && is_day(day) ? day : today
    const selected = pickedDay ?? start_day
    const shown = pickedMonth ?? from_key(start_day)
    const year = shown.getFullYear()
    const month = shown.getMonth()

    const first_weekday = new Date(year, month, 1).getDay()
    const days = Array.from({ length: 42 }, (_, index) => new Date(year, month, 1 - first_weekday + index))

    const blocks = placeAgendas(agendas)

    const selected_agendas = agendas.filter((agenda) => agenda.due_date === selected)

    const last_day = from_key(today)
    last_day.setDate(last_day.getDate() + UPCOMING_DAYS)
    const last_key = to_key(last_day)

    // The same agenda on consecutive days is 1 row. One that already started begins at today.
    const upcoming_agendas = groupAgendas(agendas.filter((agenda) => agenda.due_date >= today && agenda.status === "active"))
        .map((run) => ({ ...run[0], end: run[run.length - 1].due_date }))
        .filter((agenda) => agenda.due_date <= last_key)

    const format_day = (key: string) =>
        key === today ? "Today" : from_key(key).toLocaleDateString("en-GB", { day: "numeric", month: "short" })

    // The last day that can be picked as stop
    let last_stop: string | undefined
    if (startDate) {
        const date = from_key(startDate)
        date.setDate(date.getDate() + MAX_AGENDA_DAYS - 1)
        last_stop = to_key(date)
    }

    // Stop can't be before start
    const change_start = (key: string) => {
        setStartDate(key)
        if (key > stopDate) setStopDate(key)
    }

    const go_to_day = (key: string) => {
        setPickedDay(key)
        setPickedMonth(from_key(key))
    }

    const in_clear_range = (agenda: AgendaProps) => agenda.due_date >= clearFrom && agenda.due_date <= clearTo
    const clear_count = clearFrom && clearTo ? agendas.filter(in_clear_range).length : 0

    const open_clear = () => {
        setClearFrom(selected)
        setClearTo(selected)
        setClearOpen(true)
    }

    const handle_clear = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        setClearing(true)
        try {
            const res = await fetch("/api/agenda/delete_range", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ from: clearFrom, to: clearTo }),
            })
            if (!res.ok) throw new Error(`Clear agendas failed: ${res.status}`)

            setAgendas((current) => current.filter((agenda) => !in_clear_range(agenda)))
            setClearOpen(false)
        } catch (error) {
            console.error(error)
            alert("Error while clearing agendas !")
        } finally {
            setClearing(false)
        }
    }

    const open_form = (agenda: AgendaProps | null) => {
        setEditAgenda(agenda)
        setMultiple(false)
        setStartDate(selected)
        setStopDate(selected)
        setFormOpen(true)
    }

    const handle_save = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const tag = form.get("tag")
        const values = {
            title: String(form.get("title")).trim(),
            description: String(form.get("description")).trim() || null,
            due_date: editAgenda?.due_date ?? startDate,
            tag: isAgendaTag(tag) ? tag : "activity",
        }

        setSaving(true)
        try {
            const res = await fetch(editAgenda ? "/api/agenda/update" : "/api/agenda/create", {
                method: editAgenda ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editAgenda ? { id: editAgenda.id, ...values } : { ...values, until: multiple ? stopDate : startDate }),
            })
            if (!res.ok) throw new Error(`Save agenda failed: ${res.status}`)

            if (editAgenda) {
                setAgendas((current) => current.map((agenda) => (agenda.id === editAgenda.id ? { ...agenda, ...values } : agenda)))
            } else {
                // 1 agenda for each day
                const created: AgendaProps[] = await res.json()
                setAgendas((current) => [...current, ...created.map(to_agenda)])
                go_to_day(startDate)
            }
            setFormOpen(false)
        } catch (error) {
            console.error(error)
            alert("Error while saving agenda !")
        } finally {
            setSaving(false)
        }
    }

    const handle_set_status = async (agenda: AgendaProps) => {
        const status = agenda.status === "active" ? "canceled" : "active"

        try {
            const res = await fetch("/api/agenda/set_status", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: agenda.id, status }),
            })
            if (!res.ok) throw new Error(`Set agenda status failed: ${res.status}`)

            setAgendas((current) => current.map((item) => (item.id === agenda.id ? { ...item, status } : item)))
        } catch (error) {
            console.error(error)
            alert("Error while changing agenda status !")
        }
    }

    const handle_delete = async (agenda: AgendaProps) => {
        if (!confirm(`Delete "${agenda.title}" ? This can't be undone.`)) return

        try {
            const res = await fetch("/api/agenda/delete", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: agenda.id }),
            })
            if (!res.ok) throw new Error(`Delete agenda failed: ${res.status}`)

            setAgendas((current) => current.filter(({ id }) => id !== agenda.id))
        } catch (error) {
            console.error(error)
            alert("Error while deleting agenda !")
        }
    }

    return (
        <div className="flex min-h-full flex-col gap-6 md:h-full">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold text-[#22C55E]">Your Agenda</h1>
                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="destructive" onClick={open_clear}>
                        <Trash2 data-icon="inline-start" aria-hidden />
                        Clear
                    </Button>
                    <Button variant="secondary" onClick={() => go_to_day(today)}>Today</Button>
                    <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setPickedMonth(new Date(year, month - 1, 1))}>
                        <ChevronLeft aria-hidden />
                    </Button>
                    <p className="w-32 text-center font-medium md:w-36">
                        {shown.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                    </p>
                    <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setPickedMonth(new Date(year, month + 1, 1))}>
                        <ChevronRight aria-hidden />
                    </Button>
                </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-5 lg:flex-row">
                <div className="flex h-[28rem] min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card lg:h-auto lg:flex-1">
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
                            const lane_agendas = LANES.map((lane) => day_agendas.find((agenda) => blocks.get(agenda.id)?.lane === lane))
                            const hidden_count = day_agendas.length - lane_agendas.filter(Boolean).length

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
                                    className="relative flex min-h-0 min-w-0 flex-col gap-1 overflow-x-visible overflow-y-clip bg-card p-1.5 text-left outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:ring-2 aria-pressed:ring-[#22C55E] aria-pressed:ring-inset"
                                >
                                    <span className={`relative flex size-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${number_color}`}>
                                        {date.getDate()}
                                    </span>
                                    {lane_agendas.map((agenda, lane) => {
                                        const block = agenda && blocks.get(agenda.id)

                                        // 1 bar covers the whole week, drawn by its first day there. Other days only keep the space.
                                        if (!agenda || !block || (block.days_before > 0 && weekday !== 0)) {
                                            return <span key={lane} aria-hidden className="h-4 shrink-0" />
                                        }

                                        const from_last_week = block.days_before > 0
                                        const to_next_week = block.days_after > 6 - weekday
                                        const more_days = Math.min(block.days_after, 6 - weekday)
                                        // Between 2 days: 6px padding on both sides + 1px line. A side that goes on to another week reaches the edge.
                                        const extra = more_days * 13 + (from_last_week ? 6 : 0) + (to_next_week ? 6 : 0)

                                        return (
                                            <span
                                                key={lane}
                                                // Clicks go through the bar, to the day under it
                                                className={`pointer-events-none relative z-10 h-4 shrink-0 truncate bg-card px-1 text-xs ${from_last_week ? "-ml-1.5" : "rounded-l-[4px]"} ${to_next_week ? "" : "rounded-r-[4px]"} ${agenda.status === "canceled" ? "line-through opacity-50" : ""}`}
                                                style={{
                                                    width: `calc(${(more_days + 1) * 100}% + ${extra}px)`,
                                                    // The see-through color is on top of bg-card, so the line between days doesn't show through
                                                    backgroundImage: `linear-gradient(${AGENDA_TAGS[agenda.tag].calendar} 0 0)`,
                                                }}
                                            >
                                                {agenda.title}
                                            </span>
                                        )
                                    })}
                                    {hidden_count > 0 && (
                                        <span className="relative px-1 text-xs text-muted-foreground">+{hidden_count} more</span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className="flex w-full shrink-0 flex-col gap-5 lg:w-72">
                    <Card className="flex h-72 min-h-0 flex-col gap-0 py-0 lg:h-auto lg:flex-1">
                        <div className="flex items-center justify-between gap-2 border-b border-border bg-muted px-4 py-2.5">
                            <h2 className="text-sm font-semibold">
                                {from_key(selected).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                            </h2>
                            <Button size="sm" onClick={() => open_form(null)}>
                                <Plus data-icon="inline-start" aria-hidden />
                                Add
                            </Button>
                        </div>

                        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3 [scrollbar-width:none]">
                            {selected_agendas.length === 0 && (
                                <p className="py-6 text-center text-sm text-muted-foreground">Nothing on this day.</p>
                            )}

                            {selected_agendas.map((agenda) => (
                                <div
                                    key={agenda.id}
                                    className="flex shrink-0 flex-col gap-1 rounded-lg border p-3"
                                    // The last 2 letters are the opacity: 40 is 25%, 1A is 10%
                                    style={{ borderColor: `${AGENDA_TAGS[agenda.tag].color}40`, backgroundColor: `${AGENDA_TAGS[agenda.tag].color}1A` }}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="min-w-0 pt-0.5 text-sm font-medium break-words">{agenda.title}</h3>
                                        <div className="flex shrink-0">
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                className="hover:bg-transparent hover:opacity-70 dark:hover:bg-transparent"
                                                title={agenda.status === "active" ? "Cancel" : "Restore"}
                                                aria-label={`${agenda.status === "active" ? "Cancel" : "Restore"} ${agenda.title}`}
                                                onClick={() => handle_set_status(agenda)}
                                            >
                                                {agenda.status === "active" ? <Ban aria-hidden /> : <RotateCcw aria-hidden />}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                className="hover:bg-transparent hover:opacity-70 dark:hover:bg-transparent"
                                                aria-label={`Edit ${agenda.title}`}
                                                onClick={() => open_form(agenda)}
                                            >
                                                <Pencil aria-hidden />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon-xs"
                                                className="text-destructive hover:bg-transparent hover:text-destructive hover:opacity-70 dark:hover:bg-transparent"
                                                aria-label={`Delete ${agenda.title}`}
                                                onClick={() => handle_delete(agenda)}
                                            >
                                                <Trash2 aria-hidden />
                                            </Button>
                                        </div>
                                    </div>
                                    <p className="text-xs font-semibold" style={{ color: AGENDA_TAGS[agenda.tag].color }}>{AGENDA_TAGS[agenda.tag].label}</p>
                                    {agenda.description && <p className="text-xs break-words text-muted-foreground">{agenda.description}</p>}
                                    {agenda.status === "canceled" && <p className="text-xs font-semibold text-destructive">Canceled</p>}
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="flex h-72 min-h-0 flex-col gap-0 py-0 lg:h-auto lg:flex-1">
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
                                    <span className="min-w-0">
                                        <span className="block truncate font-medium">{agenda.title}</span>
                                        <span className="block text-xs" style={{ color: AGENDA_TAGS[agenda.tag].color }}>{AGENDA_TAGS[agenda.tag].label}</span>
                                    </span>
                                    <span className="shrink-0 text-xs text-[#22C55E]">
                                        {format_day(agenda.due_date)}{agenda.end !== agenda.due_date && ` – ${format_day(agenda.end)}`}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>

            <Dialog.Root open={clearOpen} onOpenChange={setClearOpen}>
                <Dialog.Portal>
                    <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
                    <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0">
                        <Dialog.Title className="text-lg font-semibold">Clear agendas</Dialog.Title>

                        <form onSubmit={handle_clear} className="mt-5 flex flex-col gap-4">
                            <div className="grid grid-cols-2 gap-4">
                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    From
                                    <input
                                        name="from"
                                        type="date"
                                        required
                                        value={clearFrom}
                                        onChange={(event) => setClearFrom(event.target.value)}
                                        className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                    />
                                </label>
                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    To
                                    <input
                                        name="to"
                                        type="date"
                                        required
                                        value={clearTo}
                                        min={clearFrom}
                                        onChange={(event) => setClearTo(event.target.value)}
                                        className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                    />
                                </label>
                            </div>

                            <p className="text-sm text-muted-foreground">
                                {clear_count === 0
                                    ? "No agendas in these dates."
                                    : `${clear_count} ${clear_count === 1 ? "agenda" : "agendas"} will be deleted. This can't be undone.`}
                            </p>

                            <div className="mt-2 flex justify-end gap-2">
                                <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
                                <Button type="submit" variant="destructive" disabled={clearing || clear_count === 0}>Delete</Button>
                            </div>
                        </form>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>

            <Dialog.Root open={formOpen} onOpenChange={setFormOpen}>
                <Dialog.Portal>
                    <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
                    <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0">
                        <Dialog.Title className="text-lg font-semibold">{editAgenda ? "Edit agenda" : "New agenda"}</Dialog.Title>

                        <form onSubmit={handle_save} className="mt-5 flex flex-col gap-4">
                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Title
                                <Input
                                    name="title"
                                    defaultValue={editAgenda?.title}
                                    placeholder="My agenda"
                                    pattern=".*\S.*"
                                    title="Enter a title"
                                    maxLength={100}
                                    autoComplete="off"
                                    required
                                />
                            </label>

                            {!editAgenda && (
                                <div className="flex flex-col gap-3">
                                    <div role="group" aria-label="How many days" className="grid grid-cols-2 gap-2">
                                        <Button type="button" variant={multiple ? "ghost" : "secondary"} aria-pressed={!multiple} onClick={() => setMultiple(false)}>
                                            One day
                                        </Button>
                                        <Button type="button" variant={multiple ? "secondary" : "ghost"} aria-pressed={multiple} onClick={() => setMultiple(true)}>
                                            Multiple days
                                        </Button>
                                    </div>

                                    <div className={`grid gap-4 ${multiple ? "grid-cols-2" : ""}`}>
                                        <label className="flex flex-col gap-1.5 text-sm font-medium">
                                            {multiple ? "Start" : "Date"}
                                            <input
                                                type="date"
                                                required
                                                value={startDate}
                                                onChange={(event) => change_start(event.target.value)}
                                                className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                            />
                                        </label>
                                        {multiple && (
                                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                                Stop (max {MAX_AGENDA_DAYS} days)
                                                <input
                                                    type="date"
                                                    required
                                                    value={stopDate}
                                                    min={startDate}
                                                    max={last_stop}
                                                    onChange={(event) => setStopDate(event.target.value)}
                                                    className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                                />
                                            </label>
                                        )}
                                    </div>
                                </div>
                            )}

                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Tag
                                <select
                                    name="tag"
                                    defaultValue={editAgenda?.tag ?? "activity"}
                                    className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                                >
                                    {Object.entries(AGENDA_TAGS).map(([value, { label }]) => (
                                        <option key={value} value={value}>{label}</option>
                                    ))}
                                </select>
                            </label>

                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Description (optional, max 200 letters)
                                <Textarea
                                    name="description"
                                    defaultValue={editAgenda?.description ?? ""}
                                    className="resize-none [scrollbar-width:none]"
                                    placeholder="What is it about ?"
                                    maxLength={200}
                                />
                            </label>

                            <div className="mt-2 flex justify-end gap-2">
                                <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
                                <Button type="submit" disabled={saving}>{editAgenda ? "Save" : "Add"}</Button>
                            </div>
                        </form>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    )
}
