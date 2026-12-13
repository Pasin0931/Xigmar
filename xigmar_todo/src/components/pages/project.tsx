"use client"

import { useState, useEffect } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"

import { Card } from "@/components/ui/card"

    // id          String   @id @default(nanoid(10)) @map("_id")
    // title       String
    // description String?
    // status      String   @default("online")  // online, archive

type ProjectsProps = {
    id: string
    title: string
    description: string | null
    status: "online" | "archive"
}

export default function Projects() {
    const [Projects, setProjects] = useState<null | ProjectsProps[]>([])

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex flex-row items-center justify-between">
                <h1 className="text-2xl font-semibold text-[#22C55E]">Your Projects</h1>
                <Button className="gap-1 px-3">
                    <Plus data-icon="inline-start" aria-hidden />
                    <p>New</p>
                </Button>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                <Card className="py-10">

                </Card>
                <Card className="py-10">

                </Card>
            </div>
        </div>
    )
}