import { type NavMenuItem } from "@/types/auth.types"
import {
  Building2,
  Car,
  FileText,
  GalleryHorizontal,
  Images,
  LayoutDashboard,
  Scale,
  Users,
} from "lucide-react"

export const Sidebar_Menu: NavMenuItem[] = [
  {
    label: "Dashboard",
    slug: "dashboard",
    icon: LayoutDashboard,
    color: "text-sky-600",
    hasSubmenu: false,
  },
  {
    label: "Portadas",
    slug: "portadas",
    icon: GalleryHorizontal,
    color: "text-indigo-600",
    hasSubmenu: false,
    permission: { portada: ["read"] },
  },
  {
    label: "Vehículos",
    slug: "vehiculos",
    icon: Car,
    color: "text-emerald-600",
    hasSubmenu: false,
    permission: { vehiculo: ["read"] },
  },
  {
    label: "Sedes",
    slug: "sedes",
    icon: Building2,
    color: "text-amber-600",
    hasSubmenu: false,
    permission: { sede: ["read"] },
  },
  {
    label: "Media",
    slug: "media",
    icon: Images,
    color: "text-cyan-600",
    hasSubmenu: false,
    permission: { media: ["read"] },
  },
  {
    label: "Reclamos",
    slug: "reclamos",
    icon: FileText,
    color: "text-rose-600",
    hasSubmenu: false,
    permission: { reclamo: ["read"] },
  },
  {
    label: "Legal",
    slug: "legal",
    icon: Scale,
    color: "text-sky-700",
    hasSubmenu: false,
    permission: { legalPage: ["read"] },
  },
  {
    label: "Usuarios",
    slug: "usuarios",
    icon: Users,
    color: "text-violet-600",
    hasSubmenu: false,
    permission: { usuario: ["read"] }, // hoy solo admin (ver matriz RBAC)
  },
]
