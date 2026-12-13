import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const STATUSES = ["active", "canceled"]

// PATCH /api/agenda/set_status: { id, status }
export async function PATCH(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const id = body?.id
    const status = body?.status

    if (typeof id !== "string" || !id) {
        return NextResponse.json({ error: "Agenda id is required" }, { status: 400 })
    }
    if (!STATUSES.includes(status)) {
        return NextResponse.json({ error: "Status must be active or canceled" }, { status: 400 })
    }

    const { count } = await prisma.agenda.updateMany({
        where: { id, user_id: session.user.id },
        data: { status },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Agenda not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
