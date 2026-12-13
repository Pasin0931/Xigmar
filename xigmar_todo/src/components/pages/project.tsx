"use client"

import { useState } from "react"

import CreatePopUp from "@/components/items/project/create_pop_up"
import UpdatePopUp from "@/components/items/project/update_pop_up"
import { Card } from "@/components/ui/card"

type ProjectsProps = {
    id: string
    title: string
    description: string | null
    status: "online" | "archive"
}

export default function Projects() {
    const [projects, setProjects] = useState<ProjectsProps[]>([])

    const handle_create = async () => {
        try {
            alert("Creating project")
        } catch (error) {
            alert("Error while creating project !")
        }
    }

    const handle_update = async (id: string, ) => {
        try {
            alert("Updating project")
        } catch (error) {
            alert("Error while updating project !")
        }
    }

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex flex-row items-center justify-between">
                <h1 className="text-2xl font-semibold text-[#22C55E]">Your Projects</h1>
                <CreatePopUp onCreate={handle_create} />
            </div>

            {projects.length === 0 && (
                <p className="text-sm text-muted-foreground">No projects yet. Click New to add one.</p>
            )}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                {projects.map((project) => (
                    <Card key={project.id} className="min-w-0 gap-1 p-4">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="truncate font-medium" title={project.title}>{project.title}</h2>
                            <UpdatePopUp project={project} onUpdate={(values) => handle_update(project.id)} />
                        </div>

                        <p className="line-clamp-2 text-xs break-words text-muted-foreground">{project.description}</p>

                        {project.status === "archive" && (
                            <p className="mt-1 text-xs text-muted-foreground">Archived</p>
                        )}
                    </Card>
                ))}
            </div>
        </div>
    )
}
