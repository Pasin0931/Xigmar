import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/projects/read: all projects of the logged-in user, newest first
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const projects = await prisma.project.findMany({
        where: { user_id: session.user.id },
        orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(projects)
}
