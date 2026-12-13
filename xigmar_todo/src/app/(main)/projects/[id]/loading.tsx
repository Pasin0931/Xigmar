import { LoaderCircle } from "lucide-react"

export default function Loading() {
    return (
        <div role="status" aria-label="Loading" className="flex h-full items-center justify-center">
            <LoaderCircle aria-hidden className="size-8 animate-spin text-[#22C55E]" />
        </div>
    )
}
