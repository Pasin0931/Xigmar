import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const STATUSES = ["normal", "priority"]

// POST /api/notes/create: { title, description, status, tag } (status and tag are optional)
export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const status = body?.status ?? "normal"
    const title = typeof body?.title === "string" ? body.title.trim() : ""
    const description = typeof body?.description === "string" ? body.description.trim() : ""
    const tag = (typeof body?.tag === "string" && body.tag.trim()) || "none"

    if (!title || title.length > 100) {
        return NextResponse.json({ error: "Title must be 1 to 100 characters" }, { status: 400 })
    }
    if (description.length > 2000) {
        return NextResponse.json({ error: "Description is too long (max 2000)" }, { status: 400 })
    }
    if (tag.length > 30) {
        return NextResponse.json({ error: "Tag is too long (max 30)" }, { status: 400 })
    }
    if (!STATUSES.includes(status)) {
        return NextResponse.json({ error: "Status must be normal or priority" }, { status: 400 })
    }

    const note = await prisma.note.create({
        data: { title, description: description || null, status, tag, user_id: session.user.id },
    })
    return NextResponse.json(note, { status: 201 })
}
