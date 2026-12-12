import { type NovalyRequestDTO } from "@/modules/novaly/application/dto/novaly.dto"
import { type NovalyPayload } from "@/modules/novaly/domain/novaly.types"

interface INombreSeparado {
  nombres: string
  apellidos: string
}

export class NovalyMapper {
  static toPayload(dto: NovalyRequestDTO): NovalyPayload {
    const { nombres, apellidos } = NovalyMapper.splitNombreCompleto(
      dto.nombreCompleto
    )

    return {
      nombres,
      apellidos,
      celular: dto.numeroCelular,
      email: dto.correoElectronico,
      tipo_documento: dto.tipoDocumento ?? "",
      numero_documento: dto.numeroDocumento ?? "",
      ciudad_origen: dto.ciudadCotizacion ?? "",
      marca: dto.marcaVehiculo ?? "",
      modelo: dto.modeloVehiculo ?? "",
      id_marca: dto.idMarca ?? 0,
      id_tienda: dto.idTienda ?? 0,
      form_name: "NUEVOS",
      city: dto.ciudadCotizacion ?? "",
      utm: NovalyMapper.buildUtm(dto),
    }
  }

  private static splitNombreCompleto(nombreCompleto: string): INombreSeparado {
    if (!nombreCompleto?.trim()) return { nombres: "", apellidos: "" }

    const partes = nombreCompleto.trim().split(/\s+/)

    if (partes.length === 1) return { nombres: partes[0], apellidos: "" }
    if (partes.length === 2) return { nombres: partes[0], apellidos: partes[1] }

    return {
      nombres: partes.slice(0, -2).join(" "),
      apellidos: partes.slice(-2).join(" "),
    }
  }

  private static buildUtm(dto: NovalyRequestDTO): string {
    const hasGranularUtm =
      dto.utmSource || dto.utmMedium || dto.utmCampaign || dto.utmTerm

    if (hasGranularUtm) {
      return [
        dto.utmSource ?? "",
        // dto.utmMedium ?? "",
        // dto.utmCampaign ?? "",
        // dto.utmTerm ?? "",
      ]
        .join("|")
        .replace(/\|+$/, "")
    }

    return dto.utmTrafico ?? "WEB"
  }
}
