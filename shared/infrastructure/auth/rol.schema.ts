import { model, models, Schema, type Model } from "mongoose"

export interface RolDocument {
  key: string
  name: string
  description: string
  permissions: Record<string, string[]>
  system: boolean
  sedeScoped: boolean
  lockVersion: number
  createdBy: string
  updatedBy: string
  createdAt: Date
  updatedAt: Date
}

const rolSchema = new Schema<RolDocument>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    permissions: { type: Schema.Types.Mixed, default: {} },
    system: { type: Boolean, default: false },
    sedeScoped: { type: Boolean, default: false },
    lockVersion: { type: Number, default: 0 },
    createdBy: { type: String, default: "" },
    updatedBy: { type: String, default: "" },
  },
  { versionKey: false, timestamps: true, collection: "roles", minimize: false }
)

export const RolModel: Model<RolDocument> =
  (models.Rol as Model<RolDocument> | undefined) ??
  model<RolDocument>("Rol", rolSchema)
