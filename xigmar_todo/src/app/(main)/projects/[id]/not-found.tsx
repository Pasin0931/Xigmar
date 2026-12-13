import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

export default function ProjectNotFound() {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <h1 className="text-2xl font-semibold text-[#22C55E]">Page not found</h1>
            <p className="text-sm text-muted-foreground">This project doesn&apos;t exist, or it was deleted.</p>
            
            <Link href="/projects" className={buttonVariants({ variant: "outline", className: "mt-3" })}>
                Back to projects
            </Link>
        </div>
    )
}
