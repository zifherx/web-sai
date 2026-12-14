import { DomainError } from "@/shared/domain/domain.error"

export class CitaNotFoundError extends DomainError {
  constructor(id: string) {
    super(`Cita "${id}" no encontrada`, 404)
  }
}
