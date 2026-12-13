"use client"

import type { FormEvent } from "react"
import { useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type ProjectsProps = {
    id: string
    title: string
    description: string | null
    status: "online" | "archive"
}

type UpdatePopUpProps = {
    project: ProjectsProps
    onUpdate: (values: Omit<ProjectsProps, "id">) => void
}

export default function UpdatePopUp({ project, onUpdate }: UpdatePopUpProps) {
    const [open, setOpen] = useState(false)

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)

        onUpdate({
            title: String(form.get("title")).trim(),
            description: String(form.get("description")).trim() || null,
            status: form.get("status") === "archive" ? "archive" : "online",
        })
        setOpen(false)
    }

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger render={<Button variant="ghost" size="icon-sm" aria-label={`Edit ${project.title}`} />}>
                <Pencil aria-hidden />
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
                <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0">
                    <Dialog.Title className="text-lg font-semibold">Edit project</Dialog.Title>

                    <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                        <label className="flex flex-col gap-1.5 text-sm font-medium">
                            Title
                            <Input
                                name="title"
                                defaultValue={project.title}
                                placeholder="My project"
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
                                defaultValue={project.description ?? ""}
                                placeholder="What is it about ?"
                                maxLength={200}
                            />
                        </label>

                        <label className="flex flex-col gap-1.5 text-sm font-medium">
                            Status
                            <select
                                name="status"
                                defaultValue={project.status}
                                className="h-8 rounded-lg border border-input bg-popover px-2 text-sm scheme-dark outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                            >
                                <option value="online">Online</option>
                                <option value="archive">Archive</option>
                            </select>
                        </label>

                        <div className="mt-2 flex justify-end gap-2">
                            <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
                            <Button type="submit">Save</Button>
                        </div>
                    </form>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
