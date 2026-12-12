import { betterAuth, generateId } from "better-auth"
import { prismaAdapter } from "better-auth/adapters/prisma"

import { authClient } from "@/lib/auth-client"

import { prisma } from "@/lib/prisma"

export const auth = betterAuth({
    database: prismaAdapter(prisma, { provider: "mongodb" }),
    advanced: {
        database: {
            // Short 10 character ID for users, the normal 32 for everything else
            generateId: ({ model }) => generateId(model === "user" ? 10 : 32),
        },
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            prompt: "select_account",
        },
    },
})