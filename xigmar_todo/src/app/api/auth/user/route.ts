import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/lib/auth"

// GET /api/auth/user: details of the logged-in user
export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({ headers: req.headers })

    if (!session) {
        return NextResponse.json({ error: "Not logged in" }, { status: 401 })
    }

    const { id, name, email, image } = session.user
    return NextResponse.json({ id, name, email, image })
}
