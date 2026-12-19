import { NextRequest, NextResponse } from "next/server"

import { groupAgendas } from "@/lib/agenda-runs"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/home/read: name, counts, unfinished tasks, active agendas and priority notes of the logged-in user
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })
    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const user_id = session.user.id

    const [project_count, task_count, note_count, tasks, all_agendas, notes] = await Promise.all([
        prisma.project.count({ where: { user_id } }),
        prisma.task.count({ where: { user_id } }),
        prisma.note.count({ where: { user_id } }),
        prisma.task.findMany({
            where: { user_id, status: { not: "done" }, project: { status: "online" } },
            select: { id: true, title: true, status: true, due_date: true, project_id: true, project: { select: { title: true } } },
        }),
        prisma.agenda.findMany({
            where: { user_id },
            select: { id: true, title: true, description: true, status: true, due_date: true, tag: true },
        }),
        prisma.note.findMany({
            where: { user_id, status: "priority" },
            select: { id: true, title: true },
            orderBy: { createdAt: "desc" },
        }),
    ])

    // The same agenda on consecutive days counts as 1
    const dated = all_agendas.flatMap((agenda) => (agenda.due_date ? [{ ...agenda, due_date: agenda.due_date.toISOString().slice(0, 10) }] : []))
    const runs = groupAgendas(dated)
    const agenda_count = runs.length + all_agendas.length - dated.length

    // The page picks the upcoming ones, in the user's own timezone
    const agendas = runs
        .filter(([first]) => first.status === "active")
        .map((run) => ({ id: run[0].id, title: run[0].title, tag: run[0].tag, start: run[0].due_date, end: run[run.length - 1].due_date }))

    return NextResponse.json({
        name: session.user.name,
        counts: { projects: project_count, tasks: task_count, agendas: agenda_count, notes: note_count },
        tasks,
        agendas,
        notes,
    })
}
