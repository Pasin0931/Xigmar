import { NextRequest, NextResponse } from "next/server"

import { isAgendaTag } from "@/lib/agenda-tags"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const STATUSES = ["active", "canceled"]

// POST /api/agenda/create: { title, description, due_date, status, tag } (status and tag are optional)
export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const status = body?.status ?? "active"
    const tag = body?.tag ?? "activity"
    const title = typeof body?.title === "string" ? body.title.trim() : ""
    const description = typeof body?.description === "string" ? body.description.trim() : ""
    const due_date = body?.due_date ? new Date(body.due_date) : null

    if (!title || title.length > 100) {
        return NextResponse.json({ error: "Title must be 1 to 100 characters" }, { status: 400 })
    }
    if (description.length > 200) {
        return NextResponse.json({ error: "Description is too long (max 200)" }, { status: 400 })
    }
    if (!due_date || Number.isNaN(due_date.getTime())) {
        return NextResponse.json({ error: "A valid due date is required" }, { status: 400 })
    }
    if (!STATUSES.includes(status)) {
        return NextResponse.json({ error: "Status must be active or canceled" }, { status: 400 })
    }
    if (!isAgendaTag(tag)) {
        return NextResponse.json({ error: "Tag must be activity, milestone or task" }, { status: 400 })
    }

    const agenda = await prisma.agenda.create({
        data: { title, description: description || null, due_date, status, tag, user_id: session.user.id },
    })
    return NextResponse.json(agenda, { status: 201 })
}
