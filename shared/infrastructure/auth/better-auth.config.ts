import { attachDatabasePool } from "@vercel/functions"
import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { MongoClient } from "mongodb"

const globalForAuth = globalThis as typeof globalThis & {
  _authMongoClient?: MongoClient
}

const client = (globalForAuth._authMongoClient ??= new MongoClient(
  process.env.DATABASE_URL!,
  {
    maxPoolSize: 3,
    minPoolSize: 0,
    maxIdleTimeMS: 30_000,
    serverSelectionTimeoutMS: 10_000,
    appName: "web-sai-auth",
  }
))

attachDatabasePool(client)

const PUBLIC_SIGN_UP_PATHS = new Set(["/sign-up/email"])

export const blockPublicSignUp = createAuthMiddleware(async (ctx) => {
  if (ctx.request && PUBLIC_SIGN_UP_PATHS.has(ctx.path)) {
    throw new APIError("FORBIDDEN", {
      message: "El registro público está deshabilitado",
    })
  }
})

export const auth = betterAuth({
  database: mongodbAdapter(client.db(), { client }),
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  session: {
    expiresIn: 60 * 60 * 8,
    updateAge: 60 * 60,
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  user: {
    additionalFields: {
      rol: { type: "string", defaultValue: "sede", input: false },
      sedeId: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
    },
  },
  trustedOrigins: (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
    .split(",")
    .filter(Boolean),
  hooks: { before: blockPublicSignUp },
  plugins: [nextCookies()],
})
