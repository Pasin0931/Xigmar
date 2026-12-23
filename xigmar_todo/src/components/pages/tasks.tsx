"use client"

import type { DragEvent, FormEvent } from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Dialog } from "@base-ui/react/dialog"
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react"

import Loading from "@/components/items/loading"
import Description from "@/components/items/project/description"
import { Button, buttonVariants } from "@/components/ui/button"

import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

    // id          String   @id @default(nanoid(10)) @map("_id")
    // title       String
    // description String?
    // status      String   @default("pending")  // pending, todo, inprogress, done
    // due_date    DateTime?

type TasksProps = {
    id: string
    title: string
    description: string | null
    status: "pending" | "todo" | "inprogress" | "done"
    due_date: string | null
}

// "2026-12-20T00:00:00.000Z" becomes "20 Dec 2026"
function format_date(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
}

// "Overdue" if the date has passed, "At-Risk" if it is today or within 2 days
function check_due_date(due_date: string) {
    const now = new Date()
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
    const days_left = (new Date(due_date).setUTCHours(0, 0, 0, 0) - today) / (24 * 60 * 60 * 1000)

    if (days_left < 0) return "Overdue"
    if (days_left <= 2) return "At-Risk"
    return null
}

// Puts overdue tasks first, then at-risk ones, then the rest
function urgency(task: TasksProps) {
    const due = task.due_date && task.status !== "done" ? check_due_date(task.due_date) : null
    if (due === "Overdue") return 0
    if (due === "At-Risk") return 1
    return 2
}

export default function Tasks() {
    const { id } = useParams<{ id: string }>()

    const [tasks, setTasks] = useState<TasksProps[]>([])
    const [loading, setLoading] = useState(true)
    const [projectName, setProjectName] = useState<string>("...")
    const [projectStatus, setProjectStatus] = useState<string | null>(null)
    
    const [createOpen, setCreateOpen] = useState(false)
    const [creating, setCreating] = useState(false)
    const [editTask, setEditTask] = useState<TasksProps | null>(null)
    const [editOpen, setEditOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const [dragTask, setDragTask] = useState<TasksProps | null>(null) // the task being dragged
    const [overStatus, setOverStatus] = useState<TasksProps["status"] | null>(null) // the card it is over

    useEffect(() => {
        const load_project_name = async () => {
            try {
                const res = await fetch(`/api/projects/${id}/name`)
                if (!res.ok) throw new Error(`Read project name failed: ${res.status}`)
                const { name, status_ } = await res.json()
                setProjectName(name)
                setProjectStatus(status_)
            } catch (error) {
                console.error(error)
                alert("Error while loading project name/status !")
            }
        }
        const load_tasks = async () => {
            try {
                const res = await fetch(`/api/tasks/read/${id}`)
                if (!res.ok) throw new Error(`Read project task data failed: ${res.status}`)
                const these_tasks = await res.json()
                setTasks(these_tasks)
            } catch (error) {
                console.error(error)
                alert("Error while loading tasks !")
            }
        }

        Promise.all([load_project_name(), load_tasks()]).finally(() => setLoading(false))
    }, [id])

    const handle_create = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)

        setCreating(true)
        try {
            const res = await fetch("/api/tasks/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    project_id: id,
                    title: form.get("title"),
                    description: form.get("description"),
                    status: form.get("status"),
                    due_date: form.get("due_date") || null,
                }),
            })
            if (!res.ok) throw new Error(`Create task failed: ${res.status}`)

            const task: TasksProps = await res.json()
            setTasks((current) => [task, ...current])
            setCreateOpen(false)
        } catch (error) {
            console.error(error)
            alert("Error while creating task !")
        } finally {
            setCreating(false)
        }
    }

    const handle_update = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!editTask) return
        const form = new FormData(event.currentTarget)
        const values = {
            title: String(form.get("title")).trim(),
            description: String(form.get("description")).trim() || null,
            due_date: String(form.get("due_date")) || null,
        }

        setSaving(true)
        try {
            const res = await fetch("/api/tasks/update", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: editTask.id, ...values }),
            })
            if (!res.ok) throw new Error(`Update task failed: ${res.status}`)

            setTasks((current) => current.map((task) => (task.id === editTask.id ? { ...task, ...values } : task)))
            setEditOpen(false)
        } catch (error) {
            console.error(error)
            alert("Error while updating task !")
        } finally {
            setSaving(false)
        }
    }

    const handle_delete = async (task: TasksProps) => {
        if (!confirm(`Delete "${task.title}" ? This can't be undone`)) return

        try {
            const res = await fetch("/api/tasks/delete", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: task.id }),
            })
            if (!res.ok) throw new Error(`Delete task failed: ${res.status}`)

            setTasks((current) => current.filter(({ id }) => id !== task.id))
        } catch (error) {
            console.error(error)
            alert("Error while deleting task !")
        }
    }

    const handle_set_status = async (task: TasksProps, status: TasksProps["status"]) => {
        if (task.status === status) return

        const change_status = (new_status: TasksProps["status"]) =>
            setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, status: new_status } : item)))

        change_status(status) // move it right away
        try {
            const res = await fetch("/api/tasks/set_status", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: task.id, status }),
            })
            if (!res.ok) throw new Error(`Set task status failed: ${res.status}`)
        } catch (error) {
            console.error(error)
            change_status(task.status) // put it back
            alert("Error while moving task !")
        }
    }

    // Lets a card receive dragged tasks
    const drop_area = (status: TasksProps["status"]) => ({
        "data-over": dragTask !== null && overStatus === status ? true : undefined,
        onDragOver: (event: DragEvent<HTMLDivElement>) => {
            if (!dragTask) return
            event.preventDefault() // allows dropping here
            setOverStatus(status)
        },
        onDragLeave: (event: DragEvent<HTMLDivElement>) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOverStatus(null)
        },
        onDrop: (event: DragEvent<HTMLDivElement>) => {
            event.preventDefault()
            if (dragTask) handle_set_status(dragTask, status)
            setDragTask(null)
            setOverStatus(null)
        },
    })

    const show_tasks = (status: TasksProps["status"]) => (
        <div className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto px-3 [scrollbar-width:none]">

            {tasks.filter((task) => task.status === status).sort((a, b) => urgency(a) - urgency(b)).map((task) => (
                <div
                    key={task.id}
                    draggable
                    onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move"
                        event.dataTransfer.setData("text/plain", task.title)
                        setDragTask(task)
                    }}
                    onDragEnd={() => {
                        setDragTask(null)
                        setOverStatus(null)
                    }}
                    className={`flex shrink-0 flex-col gap-1 rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/10 p-3 cursor-grab active:cursor-grabbing ${dragTask?.id === task.id ? "opacity-40" : ""}`}
                >
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="min-w-0 pt-0.5 text-sm font-medium break-words">{task.title}</h3>
                        <div className="flex shrink-0">
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                className="hover:bg-transparent hover:opacity-70 dark:hover:bg-transparent"
                                aria-label={`Edit ${task.title}`}
                                onClick={() => {
                                    setEditTask(task)
                                    setEditOpen(true)
                                }}
                            >
                                <Pencil aria-hidden />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                className="text-destructive hover:bg-transparent hover:opacity-70 dark:hover:bg-transparent hover:text-destructive"
                                aria-label={`Delete ${task.title}`}
                                onClick={() => handle_delete(task)}
                            >
                                <Trash2 aria-hidden />
                            </Button>
                        </div>
                    </div>
                    {task.description && <Description text={task.description} />}
                    {/* Touch screens can't drag, so pick the status here */}
                    <select
                        value={task.status}
                        aria-label={`Status of ${task.title}`}
                        onChange={(event) => handle_set_status(task, event.target.value as TasksProps["status"])}
                        className="mt-2 hidden h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none pointer-coarse:block focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                        <option value="pending">Pending</option>
                        <option value="todo">To-Do</option>
                        <option value="inprogress">In-Progress</option>
                        <option value="done">Done</option>
                    </select>
                    {(task.due_date || task.status === "done") && (
                        <div className="flex items-center justify-between gap-2 pt-4 text-xs">
                            {task.due_date && <p className="text-[#22C55E]">Due {format_date(task.due_date)}</p>}
                            {task.status === "done" ? (
                                <p className="ml-auto font-semibold text-[#22C55E]">Completed</p>
                            ) : (
                                task.due_date && <p className="font-semibold text-destructive">{check_due_date(task.due_date)}</p>
                            )}
                        </div>
                    )}
                </div>
            ))}

        </div>
    )

    if (loading) return <Loading />

    return (
        <div className="flex min-h-full flex-col gap-6 md:h-full">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-3 md:gap-4">
                    <Link
                        href="/projects"
                        className={buttonVariants({ variant: "secondary", size: "default" })}
                        aria-label="Back to Projects"
                    >
                        <ArrowLeft aria-hidden />
                        <span className="hidden sm:inline">Back to Projects</span>
                    </Link>
                    <h1 className="text-2xl font-semibold text-[#22C55E]">{projectName}</h1>
                    {projectStatus === "archive" && <p className="pl-2 text-sm font-bold text-destructive">---Archived---</p>}
                </div>
                <Dialog.Root open={createOpen} onOpenChange={setCreateOpen}>
                    <Dialog.Trigger render={<Button className="gap-1 px-3" />}>
                        <Plus data-icon="inline-start" aria-hidden />
                        New
                    </Dialog.Trigger>

                    <Dialog.Portal>
                        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
                        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0">
                            <Dialog.Title className="text-lg font-semibold">New task</Dialog.Title>

                            <form onSubmit={handle_create} className="mt-5 flex flex-col gap-4">
                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    Title
                                    <Input
                                        name="title"
                                        placeholder="My task"
                                        pattern=".*\S.*"
                                        title="Enter a title"
                                        maxLength={100}
                                        autoComplete="off"
                                        required
                                    />
                                </label>

                                <label className="flex flex-col gap-1.5 text-sm font-medium">
                                    Description (optional, max 200 letters)
                                    <Textarea
                                        name="description"
                                        className="resize-none [scrollbar-width:none]"
                                        placeholder="What needs to be done ?"
                                        maxLength={200}
                                    />
                                </label>

                                <div className="grid grid-cols-2 gap-4">
                                    <label className="flex flex-col gap-1.5 text-sm font-medium">
                                        Status
                                        <select name="status" defaultValue="pending" className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
                                            <option value="pending">Pending</option>
                                            <option value="todo">To-Do</option>
                                            <option value="inprogress">In-Progress</option>
                                            <option value="done">Done</option>
                                        </select>
                                    </label>

                                    <label className="flex flex-col gap-1.5 text-sm font-medium">
                                        Due date (optional)
                                        <input name="due_date" type="date" className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
                                    </label>
                                </div>

                                <div className="mt-2 flex justify-end gap-2">
                                    <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
                                    <Button type="submit" disabled={creating}>Create</Button>
                                </div>
                            </form>
                        </Dialog.Popup>
                    </Dialog.Portal>
                </Dialog.Root>
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Card {...drop_area("pending")} className="flex max-h-96 min-h-0 flex-col items-center pt-0 lg:max-h-none data-over:ring-2 data-over:ring-[#22C55E]">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">Pending</h2>

                    {show_tasks("pending")}
                </Card>

                <Card {...drop_area("todo")} className="flex max-h-96 min-h-0 flex-col items-center pt-0 lg:max-h-none data-over:ring-2 data-over:ring-[#22C55E]">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">To-Do</h2>

                    {show_tasks("todo")}
                </Card>

                <Card {...drop_area("inprogress")} className="flex max-h-96 min-h-0 flex-col items-center pt-0 lg:max-h-none data-over:ring-2 data-over:ring-[#22C55E]">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">In-Progress</h2>

                    {show_tasks("inprogress")}
                </Card>

                <Card {...drop_area("done")} className="flex max-h-96 min-h-0 flex-col items-center pt-0 lg:max-h-none data-over:ring-2 data-over:ring-[#22C55E]">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">Done</h2>

                    {show_tasks("done")}
                </Card>
            </div>

            <Dialog.Root open={editOpen} onOpenChange={setEditOpen}>
                <Dialog.Portal>
                    <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
                    <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0">
                        <Dialog.Title className="text-lg font-semibold">Edit task</Dialog.Title>

                        <form onSubmit={handle_update} className="mt-5 flex flex-col gap-4">
                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Title
                                <Input
                                    name="title"
                                    defaultValue={editTask?.title}
                                    placeholder="My task"
                                    pattern=".*\S.*"
                                    title="Enter a title"
                                    maxLength={100}
                                    autoComplete="off"
                                    required
                                />
                            </label>

                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Description (optional, max 200 letters)
                                <Textarea
                                    name="description"
                                    defaultValue={editTask?.description ?? ""}
                                    className="resize-none [scrollbar-width:none]"
                                    placeholder="What needs to be done ?"
                                    maxLength={200}
                                />
                            </label>

                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Due date (optional)
                                <input name="due_date" type="date" defaultValue={editTask?.due_date?.slice(0, 10)} className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
                            </label>

                            <div className="mt-2 flex justify-end gap-2">
                                <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
                                <Button type="submit" disabled={saving}>Save</Button>
                            </div>
                        </form>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    )
}
