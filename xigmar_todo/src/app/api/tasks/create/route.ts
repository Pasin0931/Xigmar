import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const STATUSES = ["pending", "todo", "inprogress", "done"]

// POST /api/tasks/create: { project_id, title, description, due_date, status } (status is optional)
export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const project_id = body?.project_id
    const status = body?.status ?? "pending"
    const title = typeof body?.title === "string" ? body.title.trim() : ""
    const description = typeof body?.description === "string" ? body.description.trim() : ""
    const due_date = body?.due_date ? new Date(body.due_date) : null

    if (typeof project_id !== "string" || !project_id) {
        return NextResponse.json({ error: "Project id is required" }, { status: 400 })
    }
    if (!title || title.length > 100) {
        return NextResponse.json({ error: "Title must be 1 to 100 characters" }, { status: 400 })
    }
    if (description.length > 200) {
        return NextResponse.json({ error: "Description is too long (max 200)" }, { status: 400 })
    }
    if (due_date && Number.isNaN(due_date.getTime())) {
        return NextResponse.json({ error: "Due date is not a valid date" }, { status: 400 })
    }
    if (!STATUSES.includes(status)) {
        return NextResponse.json({ error: "Status must be pending, todo, inprogress or done" }, { status: 400 })
    }

    // The project must belong to the logged-in user
    const project = await prisma.project.findFirst({
        where: { id: project_id, user_id: session.user.id },
        select: { id: true },
    })
    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const task = await prisma.task.create({
        data: { title, description: description || null, due_date, status, project_id, user_id: session.user.id },
    })
    return NextResponse.json(task, { status: 201 })
}
