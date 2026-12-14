import {
  ROL_USUARIO_DEFAULT,
  ROLES_USUARIO,
  type RolUsuario,
} from "@/shared/domain/rol-usuario"
import { type Document, model, models, Schema } from "mongoose"

export interface UserDocument extends Document {
  name: string
  email: string
  emailVerified: boolean
  rol: RolUsuario
  sedeId: string | null
}

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Boolean, default: false },
    rol: {
      type: String,
      enum: [...ROLES_USUARIO],
      default: ROL_USUARIO_DEFAULT,
    },
    sedeId: { type: String, default: null },
  },
  {
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    collection: "user",
    timestamps: true,
  }
)

export const UserModel =
  models.Usuario ?? model<UserDocument>("Usuario", UserSchema)
