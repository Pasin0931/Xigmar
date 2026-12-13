import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// DELETE /api/notes/delete/[id]: id is the note id
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const { id } = await params

    const { count } = await prisma.note.deleteMany({
        where: { id, user_id: session.user.id },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Note not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
