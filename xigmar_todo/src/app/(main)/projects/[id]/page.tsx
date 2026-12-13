import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"

import Tasks from "@/components/pages/tasks"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function TasksPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params

    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) redirect("/")

    const project = await prisma.project.findFirst({
        where: { id, user_id: session.user.id },
        select: { id: true },
    })
    if (!project) notFound()

    return <Tasks />
}
