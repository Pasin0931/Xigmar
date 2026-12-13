import { NextRequest, NextResponse } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

// No login token: go to the login page. The API routes still check that the token is real.
export function proxy(req: NextRequest) {
    if (!getSessionCookie(req)) {
        return NextResponse.redirect(new URL("/", req.url))
    }
    return NextResponse.next()
}

export const config = {
    matcher: ["/home/:path*", "/projects/:path*", "/agenda/:path*", "/notes/:path*"],
}
