import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/tasks/read/[id]: all tasks of one project, newest first (id is the project id)
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const { id } = await params

    const tasks = await prisma.task.findMany({
        where: { project_id: id, user_id: session.user.id },
        orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(tasks)
}
