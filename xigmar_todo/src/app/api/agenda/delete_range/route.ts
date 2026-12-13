import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// "2026-12-13" to a Date, or null if it is not a real date
function parse_day(value: unknown) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? null : date
}

// DELETE /api/agenda/delete_range: { from, to } (both days are included)
export async function DELETE(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const from = parse_day(body?.from)
    const to = parse_day(body?.to)

    if (!from || !to) {
        return NextResponse.json({ error: "Valid from and to dates are required" }, { status: 400 })
    }
    if (from > to) {
        return NextResponse.json({ error: "From must be before to" }, { status: 400 })
    }

    const day_after = new Date(to)
    day_after.setUTCDate(day_after.getUTCDate() + 1)

    const { count } = await prisma.agenda.deleteMany({
        where: { user_id: session.user.id, due_date: { gte: from, lt: day_after } },
    })
    return NextResponse.json({ count })
}
