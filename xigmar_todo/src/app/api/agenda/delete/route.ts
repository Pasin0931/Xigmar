import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// DELETE /api/agenda/delete: { id }
export async function DELETE(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const id = body?.id

    if (typeof id !== "string" || !id) {
        return NextResponse.json({ error: "Agenda id is required" }, { status: 400 })
    }

    const { count } = await prisma.agenda.deleteMany({
        where: { id, user_id: session.user.id },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Agenda not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
