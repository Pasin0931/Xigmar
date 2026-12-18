import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// PUT /api/notes/update: { id, title, description, tag } (status has its own route: set_status)
export async function PUT(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const id = body?.id
    const title = typeof body?.title === "string" ? body.title.trim() : ""
    const description = typeof body?.description === "string" ? body.description.trim() : ""
    const tag = (typeof body?.tag === "string" && body.tag.trim()) || "none"

    if (typeof id !== "string" || !id) {
        return NextResponse.json({ error: "Note id is required" }, { status: 400 })
    }
    if (!title || title.length > 100) {
        return NextResponse.json({ error: "Title must be 1 to 100 characters" }, { status: 400 })
    }
    if (description.length > 2000) {
        return NextResponse.json({ error: "Description is too long (max 2000)" }, { status: 400 })
    }
    if (tag.length > 30) {
        return NextResponse.json({ error: "Tag is too long (max 30)" }, { status: 400 })
    }

    const { count } = await prisma.note.updateMany({
        where: { id, user_id: session.user.id },
        data: { title, description: description || null, tag },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Note not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
