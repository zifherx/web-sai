/* eslint-disable no-console -- logs operativos de conexión a MongoDB (visibles en los logs de Vercel) */
import { attachDatabasePool } from "@vercel/functions"
import mongoose, { connect, type ConnectOptions } from "mongoose"

const MONGODB_URI = process.env.DATABASE_URL as string

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  var mongoose: MongooseCache | undefined
}

const cached: MongooseCache = global.mongoose || { conn: null, promise: null }

if (!global.mongoose) {
  global.mongoose = cached
}

export const IS_BUILD_PHASE =
  process.env.NEXT_PHASE === "phase-production-build"

const OPTIONS: ConnectOptions = {
  bufferCommands: false,
  maxPoolSize: IS_BUILD_PHASE ? 1 : 5,
  minPoolSize: 0,
  maxIdleTimeMS: 30_000,
  serverSelectionTimeoutMS: 10_000,
  socketTimeoutMS: 45_000,
  appName: `web-sai`,
}

export async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error(
      `Falta la variable de entorno de la BD.` +
        "\nPor favor configúrala en tu archivo .env o en las variables de entorno."
    )
  }

  if (cached.conn?.connection.readyState === 1) {
    return cached.conn
  }

  if (cached.conn?.connection.readyState === 0) {
    cached.conn = null
    cached.promise = null
  }

  if (!cached.promise) {
    cached.promise = connect(MONGODB_URI, OPTIONS).then((mongo) => {
      attachDatabasePool(mongo.connection.getClient())
      if (!IS_BUILD_PHASE) console.log(`✅ MongoDB connected successfully`)
      return mongo
    })
  }

  try {
    cached.conn = await cached.promise
  } catch (err) {
    cached.promise = null
    console.error(`❌ MongoDB connection error: ${err}`)
    throw err
  }
  return cached.conn
}

const globalForListeners = globalThis as typeof globalThis & {
  _mongooseListeners?: boolean
}

if (!globalForListeners._mongooseListeners) {
  globalForListeners._mongooseListeners = true

  mongoose.connection.on("connected", () => {
    console.log(`✅ Mongoose connected to MongoDB (pid ${process.pid})`)
  })

  mongoose.connection.on("error", (err) => {
    console.error("❌ Mongoose connection error", err)
  })

  mongoose.connection.on("disconnected", () => {
    console.log("❌ Mongoose disconnected from MongoDB")
  })
}
