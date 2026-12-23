"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Archive, ArchiveRestore, Trash2 } from "lucide-react"

import Loading from "@/components/items/loading"
import CreatePopUp from "@/components/items/project/create_pop_up"
import Description from "@/components/items/project/description"
import FilterSelect, { type Filter } from "@/components/items/project/filter_select"
import UpdatePopUp from "@/components/items/project/update_pop_up"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PROJECT_COLORS, type ProjectColor } from "@/lib/project-colors"

type ProjectsProps = {
    id: string
    title: string
    description: string | null
    color: ProjectColor | null
    status: "online" | "archive"
}

function matches_filter(project: ProjectsProps, filter: Filter) {
    if (filter === "all") return true
    if (filter === "online" || filter === "archive") return project.status === filter
    if (filter === "no-color") return !project.color
    return project.color === filter
}

export default function Projects() {
    const [projects, setProjects] = useState<ProjectsProps[]>([])

    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<Filter>("all")

    const shown_projects = projects.filter((project) => matches_filter(project, filter))

    useEffect(() => {
        const load_projects = async () => {
            try {
                const res = await fetch("/api/projects/read")
                if (!res.ok) throw new Error(`Read failed: ${res.status}`)
                setProjects(await res.json())
            } catch (error) {
                console.error(error)
                alert("Error while loading projects !")
            } finally {
                setLoading(false)
            }
        }
        load_projects()
    }, [])

    const handle_create = async (values: { title: string; description: string | null; color: ProjectColor | null }) => {
        try {
            const res = await fetch("/api/projects/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values),
            })
            if (!res.ok) throw new Error(`Create failed: ${res.status}`)

            const project: ProjectsProps = await res.json()
            setProjects((current) => [project, ...current])
        } catch (error) {
            console.error(error)
            alert("Error while creating project !")
        }
    }

    const handle_update = async (id: string, values: { title: string; description: string | null; color: ProjectColor | null }) => {
        try {
            const res = await fetch("/api/projects/update", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, ...values }),
            })
            if (!res.ok) throw new Error(`Update failed: ${res.status}`)

            setProjects((current) =>
                current.map((project) => (project.id === id ? { ...project, ...values } : project))
            )
        } catch (error) {
            console.error(error)
            alert("Error while updating project !")
        }
    }

    const handle_set_status = async (id: string, status: ProjectsProps["status"]) => {
        try {
            const res = await fetch("/api/projects/set_status", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status }),
            })
            if (!res.ok) throw new Error(`Set status failed: ${res.status}`)

            setProjects((current) =>
                current.map((project) => (project.id === id ? { ...project, status } : project))
            )
        } catch (error) {
            console.error(error)
            alert("Error while changing project status !")
        }
    }

    const handle_delete = async (project: ProjectsProps) => {
        if (!confirm(`Delete "${project.title}" and all its tasks ? This can't be undone.`)) return

        try {
            const res = await fetch("/api/projects/delete", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: project.id }),
            })
            if (!res.ok) throw new Error(`Delete failed: ${res.status}`)

            setProjects((current) => current.filter(({ id }) => id !== project.id))
        } catch (error) {
            console.error(error)
            alert("Error while deleting project !")
        }
    }

    if (loading) return <Loading />

    return (
        <div className="flex min-h-full flex-col gap-6 md:h-full">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 md:gap-4">
                    <h1 className="text-2xl font-semibold text-[#22C55E]">Your Projects</h1>
                    <FilterSelect value={filter} onChange={setFilter} />
                </div>
                <CreatePopUp onCreate={handle_create} />
            </div>

            {projects.length === 0 && (
                <p className="text-sm text-muted-foreground">No projects yet. Click New to add one.</p>
            )}

            {projects.length > 0 && shown_projects.length === 0 && (
                <p className="text-sm text-muted-foreground">No projects match this filter.</p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {shown_projects.map((project) => (
                    <Card key={project.id} className="relative h-36 min-w-0 gap-1 p-4">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="truncate font-medium" title={project.title}>{project.title}</h2>
                            <div className="flex shrink-0">
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`${project.status === "archive" ? "Restore" : "Archive"} ${project.title}`}
                                    onClick={() => handle_set_status(project.id, project.status === "archive" ? "online" : "archive")}
                                >
                                    {project.status === "archive" ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
                                </Button>
                                <UpdatePopUp project={project} onUpdate={(values) => handle_update(project.id, values)} />
                            </div>
                        </div>

                        {project.description && <Description text={project.description} />}

                        <div className="mt-auto flex items-center justify-between">
                            {project.status === "archive" && (
                                <div className="flex flex-row items-center gap-1">
                                    <p className="text-xs text-destructive font-bold">Archived</p>
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        className="text-destructive hover:text-destructive"
                                        aria-label={`Delete ${project.title}`}
                                        onClick={() => handle_delete(project)}
                                    >
                                        <Trash2 aria-hidden />
                                    </Button>
                                </div>
                            )}
                            <Link
                                href={`/projects/${project.id}`}
                                aria-label={`View ${project.title}`}
                                className={buttonVariants({ variant: "outline", size: "sm", className: "ml-auto" })}
                            >
                                View
                            </Link>
                        </div>

                        {project.color && (
                            <div
                                aria-hidden
                                className="absolute inset-x-0 bottom-0 h-[4px]"
                                style={{ backgroundColor: PROJECT_COLORS[project.color] }}
                            />
                        )}
                    </Card>
                ))}
            </div>
        </div>
    )
}
