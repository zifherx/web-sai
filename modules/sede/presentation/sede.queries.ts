import { sedeFactory } from "@/modules/sede/infrastructure/sede.factory"
import { connectDB } from "@/shared/infrastructure/connection"
import { toPlain } from "@/shared/presentation/to-plain"
import { type ISedeFilters, type SedeType } from "@/types/api.types"
import "server-only"

export const sedeQueries = {
  getActive: async (
    filters?: Omit<ISedeFilters, "isActive">
  ): Promise<SedeType[]> => {
    await connectDB()
    return toPlain(await sedeFactory().getActive.execute(filters))
  },
  getTalleres: async (): Promise<SedeType[]> => {
    await connectDB()
    return toPlain(await sedeFactory().getTalleres.execute())
  },
}
