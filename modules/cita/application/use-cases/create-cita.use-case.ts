import { CitaMapper } from "@/modules/cita/application/cita.mapper"
import {
  type CitaResponseDTO,
  type CreateCitaDTO,
} from "@/modules/cita/application/dto/cita.dto"
import { CitaEntity } from "@/modules/cita/domain/cita.entity"
import { type ICitaRepository } from "@/modules/cita/domain/cita.repository"
import { type IEmailPort } from "@/modules/email/domain/email.repository"
import { SedeNotFoundError } from "@/modules/sede/domain/sede.errors"
import { type ISedeRepository } from "@/modules/sede/domain/sede.repository"
import { type IClienteUpsertPort } from "@/shared/domain/ports/cliente-upsert.repository"

export class CreateCitaUseCase {
  constructor(
    private readonly citaRepository: ICitaRepository,
    private readonly clienteRepository: IClienteUpsertPort,
    private readonly sedeRepository: ISedeRepository,
    private readonly emailPort: IEmailPort
  ) {}

  async execute(dto: CreateCitaDTO): Promise<CitaResponseDTO> {
    // 1. Búsqueda de sede
    const sede = await this.sedeRepository.findById(dto.sedeId)
    if (!sede) throw new SedeNotFoundError(dto.sedeId)

    // 1. Upsert del cliente
    const { cliente } = await this.clienteRepository.upsert({
      name: dto.nombres,
      tipoDocumento: dto.tipoDocumento,
      numeroDocumento: dto.numeroDocumento,
      celular: dto.celular,
      email: dto.email,
      usoDatosPersonales: true,
      aceptaPromociones: true,
    })

    // 2. Construir mensaje de WhatsApp — lógica de dominio en la entidad
    const whatsappMessage = CitaEntity.buildWhatsappMessage({
      nombre: dto.nombres,
      marca: dto.marcaFlat,
      placa: dto.placa,
      kilometraje: dto.kilometraje,
      tipoServicio: dto.tipoServicio,
      ciudadSede: dto.ciudadSede,
      comentario: dto.comentario ?? "",
    })

    // 3. Persistir la cita
    const created = await this.citaRepository.create({
      clienteId: cliente.id,
      placa: dto.placa.toUpperCase(),
      kilometraje: dto.kilometraje,
      marcaId: dto.marcaId,
      modeloId: dto.modeloId ?? "",
      marcaFlat: dto.marcaFlat,
      modeloFlat: dto.modeloFlat ?? "",
      sedeId: dto.sedeId,
      ciudadSede: dto.ciudadSede,
      tipoServicio: dto.tipoServicio,
      comentario: dto.comentario ?? "",
      whatsappMessage,
      whatsappContact: sede.celularCitas,
    })

    if (sede.correoCitas) {
      const resultado = await this.emailPort.sendCita({
        areaEmail: sede.correoCitas,
        clienteEmail: dto.email,
        clienteNombre: dto.nombres,
        tipoDocumento: dto.tipoDocumento,
        numeroDocumento: dto.numeroDocumento,
        celular: dto.celular,
        placa: created.placa,
        kilometraje: dto.kilometraje,
        marcaFlat: dto.marcaFlat,
        modeloFlat: dto.modeloFlat ?? "",
        tipoServicio: dto.tipoServicio,
        comentario: dto.comentario ?? "",
        sedeName: sede.name,
        sedeCiudad: sede.ciudad,
        sedeAddress: sede.address,
        citaId: created.id,
        fechaRegistro: created.createdAt ?? new Date(),
      })

      if (!resultado.success) {
        console.error("[CreateCitaUseCase] email falló:", {
          citaId: created.id,
          error: resultado.error,
        })
      }
    }

    return CitaMapper.toDTO(created)
  }
}
