import { Suspense } from "react"

import Loading from "@/components/items/loading"
import Agenda from "@/components/pages/agenda"

type AgendaPageProps = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

// /agenda?day=2026-12-13 opens the agenda on that day
async function AgendaOnDay({ searchParams }: AgendaPageProps) {
    const { day } = await searchParams
    return <Agenda day={typeof day === "string" ? day : undefined} />
}

export default function AgendaPage({ searchParams }: AgendaPageProps) {
    return (
        <Suspense fallback={<Loading />}>
            <AgendaOnDay searchParams={searchParams} />
        </Suspense>
    )
}
