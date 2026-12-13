import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const { id } = await params

    // user_id makes sure people can only read their own projects
    const project = await prisma.project.findFirst({
        where: { id, user_id: session.user.id },
        select: { title: true, status: true },
    })
    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }
    return NextResponse.json({ name: project.title, status_: project.status })
}
