import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/agenda/read: all agendas of the logged-in user, earliest first
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const agendas = await prisma.agenda.findMany({
        where: { user_id: session.user.id },
        orderBy: { due_date: "asc" },
    })
    return NextResponse.json(agendas)
}
