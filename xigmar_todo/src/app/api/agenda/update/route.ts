import { NextRequest, NextResponse } from "next/server"

import { isAgendaTag } from "@/lib/agenda-tags"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// PUT /api/agenda/update: { id, title, description, due_date, tag } (tag is optional, status has its own route: set_status)
export async function PUT(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const id = body?.id
    const tag = body?.tag ?? undefined // undefined keeps the current tag
    const title = typeof body?.title === "string" ? body.title.trim() : ""
    const description = typeof body?.description === "string" ? body.description.trim() : ""
    const due_date = body?.due_date ? new Date(body.due_date) : null

    if (typeof id !== "string" || !id) {
        return NextResponse.json({ error: "Agenda id is required" }, { status: 400 })
    }
    if (!title || title.length > 100) {
        return NextResponse.json({ error: "Title must be 1 to 100 characters" }, { status: 400 })
    }
    if (description.length > 200) {
        return NextResponse.json({ error: "Description is too long (max 200)" }, { status: 400 })
    }
    if (!due_date || Number.isNaN(due_date.getTime())) {
        return NextResponse.json({ error: "A valid due date is required" }, { status: 400 })
    }
    if (tag !== undefined && !isAgendaTag(tag)) {
        return NextResponse.json({ error: "Tag must be activity, milestone or task" }, { status: 400 })
    }

    const { count } = await prisma.agenda.updateMany({
        where: { id, user_id: session.user.id },
        data: { title, description: description || null, due_date, tag },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Agenda not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
