// The colors a project can have. null means no color.
export const PROJECT_COLORS = {
    red: "#EF4444",
    orange: "#F97316",
    yellow: "#EAB308",
    green: "#22C55E",
    blue: "#3B82F6",
    purple: "#A855F7",
} as const

export type ProjectColor = keyof typeof PROJECT_COLORS

export function isProjectColor(value: unknown): value is ProjectColor {
    return typeof value === "string" && Object.hasOwn(PROJECT_COLORS, value)
}
