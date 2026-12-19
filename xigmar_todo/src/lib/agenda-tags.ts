// calendar is the background inside the calendar. Its last 2 letters are the opacity: 40 is 25%
export const AGENDA_TAGS = {
    activity: { label: "Activity", color: "#22C55E", calendar: "#22C55E40" },
    milestone: { label: "Milestone", color: "#FACC15", calendar: "#FACC1540" },
    task: { label: "Task", color: "#60A5FA", calendar: "#60A5FA40" },
} as const

export type AgendaTag = keyof typeof AGENDA_TAGS

export function isAgendaTag(value: unknown): value is AgendaTag {
    return typeof value === "string" && Object.hasOwn(AGENDA_TAGS, value)
}
