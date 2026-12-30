import { type Recurso } from "@/shared/domain/authorization/permission-statement"

export const RECURSO_LABEL: Record<Recurso, string> = {
  usuario: "Usuarios",
  rol: "Roles y permisos",
  siteSettings: "Configuración del sitio",
  systemEmail: "Correos del sistema",
  bitacora: "Bitácora",
  portada: "Portadas",
  marca: "Marcas",
  carroceria: "Carrocerías",
  vehiculo: "Vehículos",
  sede: "Sedes",
  media: "Media",
  cita: "Citas",
  cotizacion: "Cotizaciones",
  reclamo: "Reclamos",
  leadCorporativo: "Leads corporativos",
  legalPage: "Páginas legales",
  legalPromotion: "Promociones legales",
  vehicleLegalNote: "Notas legales de vehículos",
}

/** Agrupación de la matriz de permisos (mismo orden que el catálogo). */
export const RECURSO_GRUPOS: { label: string; recursos: Recurso[] }[] = [
  {
    label: "Sistema",
    recursos: ["usuario", "rol", "siteSettings", "systemEmail", "bitacora"],
  },
  {
    label: "Catálogo",
    recursos: ["portada", "marca", "carroceria", "vehiculo", "sede", "media"],
  },
  {
    label: "Leads",
    recursos: ["cita", "cotizacion", "reclamo", "leadCorporativo"],
  },
  {
    label: "Legal",
    recursos: ["legalPage", "legalPromotion", "vehicleLegalNote"],
  },
]

export const ACCIONES_MATRIZ = [
  "read",
  "create",
  "update",
  "delete",
  "publish",
  "restore",
] as const

export const ACCION_LABEL: Record<string, string> = {
  read: "Ver",
  create: "Crear",
  update: "Editar",
  delete: "Eliminar",
  publish: "Publicar",
  restore: "Restaurar",
}

/** Recursos de leads que se filtran por sede cuando el rol trabaja por sede (A1). */
export const RECURSOS_POR_SEDE: Recurso[] = ["cita", "cotizacion", "reclamo"]
