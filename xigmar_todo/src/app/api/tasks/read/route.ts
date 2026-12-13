import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/tasks/read?project_id=...: all tasks of one project, newest first
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const project_id = req.nextUrl.searchParams.get("project_id")
    if (!project_id) {
        return NextResponse.json({ error: "Project id is required" }, { status: 400 })
    }

    const tasks = await prisma.task.findMany({
        where: { project_id, user_id: session.user.id },
        orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(tasks)
}
