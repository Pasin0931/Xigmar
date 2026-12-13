"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Plus } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"

import { Card } from "@/components/ui/card"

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

export default function Tasks() {
    const { id } = useParams<{ id: string }>()

    const [tasks, setTasks] = useState<null | TasksProps[]>([])
    const [projectName, setProjectName] = useState<string>("...")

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
                <Button className="gap-1 px-3">
                    <Plus data-icon="inline-start" aria-hidden />
                    <p>New</p>
                </Button>
            </div>
            <div className="grid flex-1 grid-cols-4 gap-5">
                <Card className="flex flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">Pending</h2>

            
                </Card>

                <Card className="flex flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">To-Do</h2>

                    
                </Card>

                <Card className="flex flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">In-Progress</h2>

                    
                </Card>

                <Card className="flex flex-col items-center pt-0">
                    <h2 className="w-full border-b border-border bg-muted py-2.5 text-center text-sm font-semibold">Done</h2>

                    
                </Card>
            </div>
        </div>
    )
}