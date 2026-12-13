"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import appIcon from "@/app/icon.png"
import { Button } from "@/components/ui/button"

import { authClient } from "@/lib/auth-client"

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden data-icon="inline-start">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" />
        </svg>
    )
}

export default function Auth() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const reset = () => setLoading(false)
        window.addEventListener("pageshow", reset)
        return () => window.removeEventListener("pageshow", reset)
    }, [])

    async function handleGoogle() {
        setLoading(true)
        try {
            // Already logged in: skip Google
            const { data: session } = await authClient.getSession()
            if (session) {
                router.push("/home")
                return
            }

            const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/home" })
            if (!error) return // keep spinning until Google opens
            console.error("Could not sign in", error)
        } catch (error) {
            console.error("Could not sign in", error)
        }
        setLoading(false)
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(to_right,#22C55E26_1px,transparent_1px),linear-gradient(to_bottom,#22C55E26_1px,transparent_1px)] bg-size-[24px_24px] bg-center p-6">
            <div className="flex w-full max-w-sm flex-col items-center rounded-xl border border-border bg-sidebar p-8 text-center">
                <Image src={appIcon} alt="" width={56} height={56} priority />
                <h1 className="mt-5 text-2xl font-semibold">Create your account</h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Keep your tasks, agenda and notes in Xigmar.
                </p>

                <Button size="lg" className="mt-8 h-11 w-full gap-2.5 disabled:opacity-70" disabled={loading} aria-busy={loading} onClick={handleGoogle}>
                    <GoogleIcon />
                    Continue with Google
                    {loading && <LoaderCircle aria-hidden className="animate-spin" />}
                </Button>

                <p className="mt-4 text-xs text-muted-foreground">
                    Already have an account ? Use the same button.
                </p>
            </div>
        </main>
    )
}
