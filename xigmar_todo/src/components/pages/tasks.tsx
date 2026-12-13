"use client"

import type { FormEvent } from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Dialog } from "@base-ui/react/dialog"
import { ArrowLeft, Plus } from "lucide-react"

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

export default function Tasks() {
    const { id } = useParams<{ id: string }>()

    const [tasks, setTasks] = useState<TasksProps[]>([])
    const [projectName, setProjectName] = useState<string>("...")
    
    const [createOpen, setCreateOpen] = useState(false)
    const [creating, setCreating] = useState(false)

    useEffect(() => {
        const load_project_name = async () => {
            try {
                const res = await fetch(`/api/projects/${id}/name`)
                if (!res.ok) throw new Error(`Read project name failed: ${res.status}`)
                const { name } = await res.json()
                setProjectName(name)
            } catch (error) {
                console.error(error)
                alert("Error while loading project name !")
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

        load_project_name()
        load_tasks()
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

    const show_tasks = (status: TasksProps["status"]) => (
        <div className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-y-auto px-3 scheme-dark [scrollbar-width:thin]">

            {tasks.filter((task) => task.status === status).map((task) => (
                <div key={task.id} className="flex shrink-0 flex-col gap-1 rounded-lg border border-[#22C55E]/25 bg-[#22C55E]/10 p-3">
                    <h3 className="text-sm font-medium break-words">{task.title}</h3>
                    {task.description && <Description text={task.description} />}
                    {task.due_date && (
                        <p className="text-xs text-[#22C55E] pt-4">Due {format_date(task.due_date)}</p>
                    )}
                </div>
            ))}

        </div>
    )

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link
                        href="/projects"
                        className={buttonVariants({ variant: "secondary", size: "default" })}
                    >
                        <ArrowLeft aria-hidden />
                        Back to Projects
                    </Link>
                    <h1 className="text-2xl font-semibold text-[#22C55E]">{projectName}</h1>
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
            <div className="grid min-h-0 flex-1 grid-cols-4 gap-5">
                <Card className="flex min-h-0 flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">Pending</h2>

                    {show_tasks("pending")}
                </Card>

                <Card className="flex min-h-0 flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">To-Do</h2>

                    {show_tasks("todo")}
                </Card>

                <Card className="flex min-h-0 flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">In-Progress</h2>

                    {show_tasks("inprogress")}
                </Card>

                <Card className="flex min-h-0 flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">Done</h2>

                    {show_tasks("done")}
                </Card>
            </div>
        </div>
    )
}
