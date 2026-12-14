import { type badgeVariants } from "@/components/ui/badge"
import { type RolUsuario } from "@/shared/domain/rol-usuario"
import { type statement } from "@/shared/infrastructure/auth/permissions"
import { type VariantProps } from "class-variance-authority"

type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]

type Recurso = keyof typeof statement

export const ROL_USUARIO_DESCRIPCION: Record<RolUsuario, string> = {
  admin:
    "Acceso total: usuarios, configuración del sitio, contenido, leads y legal.",
  editor:
    "Gestiona portadas, vehículos, carrocerías, marcas y media. Solo lectura en legal.",
  editorLegal:
    "Edita y publica páginas legales, promociones y notas legales de vehículos.",
  sede: "Consulta las citas, cotizaciones y reclamos. Requiere una sede asignada.",
}

export const ROL_USUARIO_BADGE: Record<RolUsuario, BadgeVariant> = {
  admin: "default",
  editor: "secondary",
  editorLegal: "secondary",
  sede: "outline",
}

export const RECURSO_LABEL: Record<Recurso, string> = {
  usuario: "Usuarios",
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

export const ACCION_LABEL: Record<string, string> = {
  read: "Ver",
  create: "Crear",
  update: "Editar",
  delete: "Eliminar",
  publish: "Publicar",
  restore: "Restaurar",
}
