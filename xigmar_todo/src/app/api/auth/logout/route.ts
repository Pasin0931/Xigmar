import { NextRequest } from "next/server"

import { auth } from "@/lib/auth"

// POST /api/auth/logout: deletes the session and clears the login cookie
export async function POST(req: NextRequest) {
    return auth.api.signOut({ headers: req.headers, asResponse: true })
}
