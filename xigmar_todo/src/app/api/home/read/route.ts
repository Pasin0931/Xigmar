import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const DAY = 24 * 60 * 60 * 1000

// GET /api/home/read: name, counts, unfinished tasks, upcoming agendas and priority notes of the logged-in user
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const user_id = session.user.id
    const now = Date.now()

    const [project_count, task_count, agenda_count, note_count, tasks, agendas, notes] = await Promise.all([
        prisma.project.count({ where: { user_id } }),
        prisma.task.count({ where: { user_id } }),
        prisma.agenda.count({ where: { user_id } }),
        prisma.note.count({ where: { user_id } }),
        prisma.task.findMany({
            where: { user_id, status: { not: "done" }, project: { status: "online" } },
            select: { id: true, title: true, status: true, due_date: true, project_id: true, project: { select: { title: true } } },
        }),
        // A bit wider than 5 days, the page picks the exact days in the user's own timezone
        prisma.agenda.findMany({
            where: { user_id, status: "active", due_date: { gte: new Date(now - 2 * DAY), lte: new Date(now + 7 * DAY) } },
            select: { id: true, title: true, due_date: true, tag: true },
            orderBy: { due_date: "asc" },
        }),
        prisma.note.findMany({
            where: { user_id, status: "priority" },
            select: { id: true, title: true },
            orderBy: { createdAt: "desc" },
        }),
    ])

    return NextResponse.json({
        name: session.user.name,
        counts: { projects: project_count, tasks: task_count, agendas: agenda_count, notes: note_count },
        tasks,
        agendas,
        notes,
    })
}
