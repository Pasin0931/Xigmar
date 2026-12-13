import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { isProjectColor } from "@/lib/project-colors"

// PUT /api/projects/update: { id, title, description, color } (status has its own route: set_status)
export async function PUT(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const id = body?.id
    const title = typeof body?.title === "string" ? body.title.trim() : ""
    const description = typeof body?.description === "string" ? body.description.trim() : ""
    const color = body?.color ?? null

    if (typeof id !== "string" || !id) {
        return NextResponse.json({ error: "Project id is required" }, { status: 400 })
    }
    if (!title || title.length > 100) {
        return NextResponse.json({ error: "Title must be 1 to 100 characters" }, { status: 400 })
    }
    if (description.length > 200) {
        return NextResponse.json({ error: "Description is too long (max 200)" }, { status: 400 })
    }
    if (color !== null && !isProjectColor(color)) {
        return NextResponse.json({ error: "Unknown color" }, { status: 400 })
    }

    // user_id makes sure people can only change their own projects
    const { count } = await prisma.project.updateMany({
        where: { id, user_id: session.user.id },
        data: { title, description: description || null, color },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
