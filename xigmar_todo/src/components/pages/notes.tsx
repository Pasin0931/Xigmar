"use client"

import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Popover } from "@base-ui/react/popover"
import { Pencil, Plus, Search, Star, Tag, Trash2 } from "lucide-react"

import Loading from "@/components/items/loading"
import Markdown from "@/components/items/markdown"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type NotesProps = {
    id: string
    title: string
    description: string | null
    status: "normal" | "priority"
    tag: string // "none" means no tag
}

const BACKDROP = "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0"
const POPUP = "fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none transition-opacity [scrollbar-width:none] data-ending-style:opacity-0 data-starting-style:opacity-0"

export default function Notes() {
    const [notes, setNotes] = useState<NotesProps[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")

    const [editNote, setEditNote] = useState<NotesProps | null>(null) // null means adding a new one
    const [formOpen, setFormOpen] = useState(false)
    const [saving, setSaving] = useState(false)

    const [viewNote, setViewNote] = useState<NotesProps | null>(null)
    const [viewOpen, setViewOpen] = useState(false)

    // Every tag in use, A to Z
    const tags = [...new Set(notes.map((note) => note.tag))]
        .filter((tag) => tag && tag !== "none")
        .sort((a, b) => a.localeCompare(b))

    // Notes that match the search, priority ones first
    const search_text = search.trim().toLowerCase()
    const shown_notes = notes
        .filter((note) => `${note.title}\n${note.description ?? ""}\n${note.tag && note.tag !== "none" ? note.tag : ""}`.toLowerCase().includes(search_text))
        .sort((a, b) => Number(b.status === "priority") - Number(a.status === "priority"))

    useEffect(() => {
        const load_notes = async () => {
            try {
                const res = await fetch("/api/notes/read")
                if (!res.ok) throw new Error(`Read notes failed: ${res.status}`)
                setNotes(await res.json())
            } catch (error) {
                console.error(error)
                alert("Error while loading notes !")
            } finally {
                setLoading(false)
            }
        }
        load_notes()
    }, [])

    const open_form = (note: NotesProps | null) => {
        setEditNote(note)
        setFormOpen(true)
    }

    const open_view = (note: NotesProps) => {
        setViewNote(note)
        setViewOpen(true)
    }

    const handle_save = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const values = {
            title: String(form.get("title")).trim(),
            description: String(form.get("description")).trim() || null,
            tag: String(form.get("tag")).trim() || "none",
        }

        setSaving(true)
        try {
            const res = await fetch(editNote ? "/api/notes/update" : "/api/notes/create", {
                method: editNote ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editNote ? { id: editNote.id, ...values } : values),
            })
            if (!res.ok) throw new Error(`Save note failed: ${res.status}`)

            if (editNote) {
                setNotes((current) => current.map((note) => (note.id === editNote.id ? { ...note, ...values } : note)))
            } else {
                const note: NotesProps = await res.json()
                setNotes((current) => [note, ...current])
            }
            setFormOpen(false)
        } catch (error) {
            console.error(error)
            alert("Error while saving note !")
        } finally {
            setSaving(false)
        }
    }

    const handle_set_status = async (note: NotesProps) => {
        const status = note.status === "priority" ? "normal" : "priority"

        try {
            const res = await fetch("/api/notes/set_status", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: note.id, status }),
            })
            if (!res.ok) throw new Error(`Set note status failed: ${res.status}`)

            setNotes((current) => current.map((item) => (item.id === note.id ? { ...item, status } : item)))
        } catch (error) {
            console.error(error)
            alert("Error while changing note status !")
        }
    }

    const handle_delete = async (note: NotesProps) => {
        if (!confirm(`Delete "${note.title}" ? This can't be undone.`)) return

        try {
            const res = await fetch(`/api/notes/delete/${note.id}`, { method: "DELETE" })
            if (!res.ok) throw new Error(`Delete note failed: ${res.status}`)

            setNotes((current) => current.filter(({ id }) => id !== note.id))
        } catch (error) {
            console.error(error)
            alert("Error while deleting note !")
        }
    }

    if (loading) return <Loading />

    return (
        <div className="flex min-h-full flex-col gap-6 md:h-full">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="shrink-0 text-2xl font-semibold text-[#22C55E]">Your Notes</h1>
                <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
                    {/* Hover (or click) to see every tag in use */}
                    <Popover.Root>
                        <Popover.Trigger openOnHover delay={100} render={<Button variant="ghost" className="gap-1 px-3" />}>
                            <Tag data-icon="inline-start" aria-hidden />
                            Tags
                        </Popover.Trigger>
                        <Popover.Portal>
                            <Popover.Positioner sideOffset={6} className="z-50">
                                <Popover.Popup aria-label="Tags in use" className="max-h-60 max-w-64 overflow-y-auto rounded-lg border border-border bg-popover p-3 text-sm text-popover-foreground shadow-lg outline-none">
                                    {tags.length === 0 && <p className="text-muted-foreground">No tags yet.</p>}
                                    <ul className="flex flex-col gap-1">
                                        {tags.map((tag) => <li key={tag} className="break-words">{tag}</li>)}
                                    </ul>
                                </Popover.Popup>
                            </Popover.Positioner>
                        </Popover.Portal>
                    </Popover.Root>
                    <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search notes or tags"
                            aria-label="Search notes or tags"
                            className="rounded-[6px] pl-8 scheme-dark"
                        />
                    </div>
                    <Button className="gap-1 px-3" onClick={() => open_form(null)}>
                        <Plus data-icon="inline-start" aria-hidden />
                        New
                    </Button>
                </div>
            </div>

            {notes.length === 0 && (
                <p className="text-sm text-muted-foreground">No notes yet. Click New to add one.</p>
            )}

            {notes.length > 0 && shown_notes.length === 0 && (
                <p className="text-sm text-muted-foreground">No notes match your search.</p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {shown_notes.map((note) => (
                    <Card key={note.id} className="relative h-28 min-w-0 justify-between gap-1 p-3 transition-colors hover:bg-accent has-[h2_button:focus-visible]:ring-2 has-[h2_button:focus-visible]:ring-ring">
                        <h2 className="min-w-0 font-medium">
                            {/* after:inset-0 makes the whole card clickable */}
                            <button
                                type="button"
                                title={note.title}
                                onClick={() => open_view(note)}
                                className="line-clamp-2 w-full cursor-pointer text-left text-sm break-words outline-none after:absolute after:inset-0"
                            >
                                {note.title}
                            </button>
                        </h2>
                        {note.tag && note.tag !== "none" && (
                            <p title={note.tag} className="truncate text-xs text-muted-foreground">{note.tag}</p>
                        )}
                        <div className="flex items-center justify-between gap-1">
                            <div className="relative z-10 -ml-1 flex shrink-0">
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={`${note.status === "priority" ? "Unmark" : "Mark"} ${note.title} as priority`}
                                    onClick={() => handle_set_status(note)}
                                >
                                    <Star aria-hidden className={note.status === "priority" ? "fill-[#22C55E] text-[#22C55E]" : ""} />
                                </Button>
                                <Button variant="ghost" size="icon-xs" aria-label={`Edit ${note.title}`} onClick={() => open_form(note)}>
                                    <Pencil aria-hidden />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    className="text-destructive hover:text-destructive"
                                    aria-label={`Delete ${note.title}`}
                                    onClick={() => handle_delete(note)}
                                >
                                    <Trash2 aria-hidden />
                                </Button>
                            </div>
                            {note.status === "priority" && <p className="text-xs font-bold text-[#22C55E]">Priority</p>}
                        </div>
                    </Card>
                ))}
            </div>

            <Dialog.Root open={viewOpen} onOpenChange={setViewOpen}>
                <Dialog.Portal>
                    <Dialog.Backdrop className={BACKDROP} />
                    <Dialog.Popup className={POPUP}>
                        <Dialog.Title className="text-lg font-semibold break-words">{viewNote?.title}</Dialog.Title>
                        {viewNote?.tag && viewNote.tag !== "none" && (
                            <p className="mt-1 text-xs font-bold break-words text-muted-foreground">{viewNote.tag}</p>
                        )}
                        <div className="mt-4 border-t border-border pt-4">
                            <Markdown text={viewNote?.description ?? "No description."} />
                        </div>
                        <div className="mt-6 flex justify-end">
                            <Dialog.Close render={<Button variant="ghost" />}>Close</Dialog.Close>
                        </div>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>

            <Dialog.Root open={formOpen} onOpenChange={setFormOpen}>
                <Dialog.Portal>
                    <Dialog.Backdrop className={BACKDROP} />
                    <Dialog.Popup className={POPUP}>
                        <Dialog.Title className="text-lg font-semibold">{editNote ? "Edit note" : "New note"}</Dialog.Title>

                        <form onSubmit={handle_save} className="mt-5 flex flex-col gap-4">
                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Title
                                <Input
                                    name="title"
                                    defaultValue={editNote?.title}
                                    placeholder="My note"
                                    pattern=".*\S.*"
                                    title="Enter a title"
                                    maxLength={100}
                                    autoComplete="off"
                                    required
                                />
                            </label>

                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Tag (optional)
                                <Input
                                    name="tag"
                                    defaultValue={editNote && editNote.tag !== "none" ? editNote.tag : ""}
                                    placeholder="Any name, like work or ideas"
                                    maxLength={30}
                                    autoComplete="off"
                                />
                            </label>

                            <label className="flex flex-col gap-1.5 text-sm font-medium">
                                Description (optional, Markdown works, max 2000 letters)
                                <Textarea
                                    name="description"
                                    defaultValue={editNote?.description ?? ""}
                                    className="max-h-72 min-h-40 resize-none [scrollbar-width:none]"
                                    placeholder="Write your note"
                                    maxLength={2000}
                                />
                            </label>

                            <div className="mt-2 flex justify-end gap-2">
                                <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
                                <Button type="submit" disabled={saving}>{editNote ? "Save" : "Create"}</Button>
                            </div>
                        </form>
                    </Dialog.Popup>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    )
}
