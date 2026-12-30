"use client"

import { SettingsDialog } from "@/components/site-settings/Settings-Dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { getVisibleSettingsTabs } from "@/constants/settings-tabs"
import { useLogout } from "@/hooks/mutations/use-auth.mutations"
import { getInitials } from "@/lib/format"
import { can } from "@/shared/domain/authorization/permission-statement"
import { type AuthUsuario } from "@/types"
import {
  Bell,
  ChevronsUpDown,
  Loader2,
  LogOut,
  Settings,
  ShieldUser,
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export function NavUser({ usuario }: { usuario: AuthUsuario }) {
  const { isMobile } = useSidebar()
  const { mutate: cerrarSesion, isPending } = useLogout()
  const initials = getInitials(usuario.nombre)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const canConfigure = getVisibleSettingsTabs(usuario.permissions).length > 0
  const canManageUsers = can(usuario.permissions, { usuario: ["read"] })

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-9 w-9 rounded-lg">
                  <AvatarFallback className="rounded-lg bg-primary/10 font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate">{usuario.nombre}</span>
                  <span className="truncate">{usuario.email}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-5" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-10 w-10 rounded-lg">
                    <AvatarFallback className="rounded-lg bg-primary/10 font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {usuario.nombre}
                    </span>
                    <span className="truncate text-xs">{usuario.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                {canConfigure && (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onSelect={() => setSettingsOpen(true)}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Configuración
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="cursor-pointer">
                  <Bell className="mr-2 h-4 w-4" />
                  Notificaciones
                </DropdownMenuItem>
                {canManageUsers && (
                  <DropdownMenuItem className="cursor-pointer" asChild>
                    <Link href={`/cms/usuarios`}>
                      <ShieldUser className="mr-2 h-4 w-4" />
                      Usuarios y permisos
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => cerrarSesion()}
                disabled={isPending}
                className="cursor-pointer text-red-custom-500 focus:bg-red-custom-500 focus:text-white"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Cerrando sesión</span>
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Cerrar sesión</span>
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      {canConfigure && (
        <SettingsDialog
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          permissions={usuario.permissions}
        />
      )}
    </>
  )
}
