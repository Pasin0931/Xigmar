"use client"

import { useState, useEffect } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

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
    const [Tasks, setTasks] = useState<null | TasksProps[]>([])

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex flex-row items-center justify-between">
                <h1 className="text-2xl font-semibold text-[#22C55E]">Your Tasks</h1>
                <Button className="gap-1 px-3">
                    <Plus data-icon="inline-start" aria-hidden />
                    <p>New</p>
                </Button>
            </div>
            <div className="grid flex-1 grid-cols-4 gap-5">
                <Card>

                </Card>
                <Card>

                </Card>
                <Card>

                </Card>
                <Card>

                </Card>
            </div>
        </div>
    )
}