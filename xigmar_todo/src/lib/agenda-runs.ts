// The most days 1 agenda can be created for at once
export const MAX_AGENDA_DAYS = 31

type RunAgenda = {
    title: string
    description: string | null
    status: string
    tag: string
    due_date: string // "2026-12-13"
}

function nextDay(day: string) {
    const date = new Date(day)
    date.setUTCDate(date.getUTCDate() + 1)
    return date.toISOString().slice(0, 10)
}

// Puts the same agenda on consecutive days into one run, earliest run first.
// Same means: same title, description, tag and status.
export function groupAgendas<T extends RunAgenda>(agendas: T[]): T[][] {
    const runs: T[][] = []
    const open = new Map<string, T[][]>() // runs waiting for an agenda on that exact day

    for (const agenda of [...agendas].sort((a, b) => a.due_date.localeCompare(b.due_date))) {
        const key = (day: string) => JSON.stringify([day, agenda.title, agenda.description, agenda.tag, agenda.status])

        let run = open.get(key(agenda.due_date))?.shift()
        if (run) {
            run.push(agenda)
        } else {
            run = [agenda]
            runs.push(run)
        }

        const next = key(nextDay(agenda.due_date))
        open.set(next, [...(open.get(next) ?? []), run])
    }
    return runs
}

export type AgendaBlock = { lane: number; days_before: number; days_after: number }

// Where each agenda goes in the calendar. A run keeps the same lane (row) on all its days so it lines up.
export function placeAgendas<T extends RunAgenda & { id: string }>(agendas: T[]): Map<string, AgendaBlock> {
    const blocks = new Map<string, AgendaBlock>()
    const taken = new Set<string>() // "day lane"

    for (const run of groupAgendas(agendas)) {
        let lane = 0
        while (run.some((agenda) => taken.has(`${agenda.due_date} ${lane}`))) lane++

        run.forEach((agenda, index) => {
            taken.add(`${agenda.due_date} ${lane}`)
            blocks.set(agenda.id, { lane, days_before: index, days_after: run.length - 1 - index })
        })
    }
    return blocks
}
