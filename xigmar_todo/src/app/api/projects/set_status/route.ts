import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// PATCH /api/projects/set_status: { id, status } (status: online or archive)
export async function PATCH(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const body = await req.json().catch(() => null)
    const id = body?.id
    const status = body?.status

    if (typeof id !== "string" || !id) {
        return NextResponse.json({ error: "Project id is required" }, { status: 400 })
    }
    if (status !== "online" && status !== "archive") {
        return NextResponse.json({ error: "Status must be online or archive" }, { status: 400 })
    }

    // user_id makes sure people can only change their own projects
    const { count } = await prisma.project.updateMany({
        where: { id, user_id: session.user.id },
        data: { status },
    })
    if (count === 0) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }
    return NextResponse.json({ success: true })
}
