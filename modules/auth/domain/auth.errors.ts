import { DomainError } from "@/shared/domain/domain.error"

export class CredencialesInvalidasError extends DomainError {
  constructor() {
    super(`Credenciales inválidas`, 401)
  }
}

export class UsuarioNoEncontradoError extends DomainError {
  constructor(id: string) {
    super(`Usuario "${id}" no encontrado en el dominio`, 404)
  }
}

export class UsuarioYaExisteError extends DomainError {
  constructor(email: string) {
    super(`Ya existe un usuario con el correo "${email}"`, 409)
  }
}

export class SeedNoAutorizadoError extends DomainError {
  constructor() {
    super("No autorizado para ejecutar el seed", 401)
  }
}

export class SeedYaEjecutadoError extends DomainError {
  constructor() {
    super(
      "Ya existe al menos un usuario — el seed no puede volver a ejecutarse",
      409
    )
  }
}

export class RolNoEncontradoError extends DomainError {
  constructor(key: string) {
    super(`El rol "${key}" no existe`, 404)
  }
}

export class RolYaExisteError extends DomainError {
  constructor(key: string) {
    super(`Ya existe un rol con la clave "${key}"`, 409)
  }
}

export class RolNoEditableError extends DomainError {
  constructor() {
    super("El rol Administrador no se puede modificar", 422)
  }
}

export class RolDeSistemaError extends DomainError {
  constructor(key: string) {
    super(`El rol "${key}" es del sistema y no se puede eliminar`, 422)
  }
}

export class RolEnUsoError extends DomainError {
  constructor(key: string, usuarios: number) {
    super(
      `El rol "${key}" está asignado a ${usuarios} usuario(s). Reasígnalos antes de eliminarlo`,
      409
    )
  }
}

export class RolVersionConflictError extends DomainError {
  constructor() {
    super(
      "Otra persona modificó este rol mientras lo editabas. Recarga para ver la versión actual",
      409
    )
  }
}

export class SedeRequeridaError extends DomainError {
  constructor() {
    super("Este rol trabaja por sede: asigna al menos una sede", 422)
  }
}

export class UltimoAdminError extends DomainError {
  constructor() {
    super("Debe quedar al menos un usuario con el rol Administrador", 422)
  }
}

export class AutoModificacionError extends DomainError {
  constructor() {
    super("No puedes cambiar tu propio rol", 422)
  }
}
