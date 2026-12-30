import { model, type Model, models, Schema } from "mongoose"

export interface UserDocument {
  name: string
  email: string
  emailVerified: boolean
  rol: string
  sedeIds: string[]
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Boolean, default: false },
    rol: { type: String, default: "sede", index: true },
    sedeIds: { type: [String], default: [] },
  },
  {
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    collection: "user",
    timestamps: true,
  }
)

export const UserModel: Model<UserDocument> =
  (models.Usuario as Model<UserDocument> | undefined) ??
  model<UserDocument>("Usuario", UserSchema)
