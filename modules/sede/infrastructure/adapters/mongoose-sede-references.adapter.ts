import { UserModel } from "@/modules/auth/infrastructure/mongoose/user.schema"
import { CitaModel } from "@/modules/cita/infrastructure/mongoose/cita.schema"
import { CotizacionModel } from "@/modules/cotizacion/infrastructure/mongoose/cotizacion.schema"
import { ReclamoModel } from "@/modules/reclamo/infrastructure/mongoose/reclamo.schema"
import type {
  ISedeReferencesPort,
  SedeReferencias,
} from "@/modules/sede/domain/sede.repository"

export class MongooseSedeReferencesAdapter implements ISedeReferencesPort {
  async count(sedeId: string): Promise<SedeReferencias> {
    const [citas, cotizaciones, reclamos, usuarios] = await Promise.all([
      CitaModel.countDocuments({ sedeId }),
      CotizacionModel.countDocuments({ sedeId }),
      ReclamoModel.countDocuments({ sedeId }),
      UserModel.countDocuments({ sedeIds: sedeId }),
    ])
    return { citas, cotizaciones, reclamos, usuarios }
  }
}
