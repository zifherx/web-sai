"use client"

import { LogoSidebar } from "@/app/(routes)/(cms)/_components/Logo-Sidebar"
import { NavMenu } from "@/app/(routes)/(cms)/_components/Nav-Menu"
import { NavUser } from "@/app/(routes)/(cms)/_components/Nav-User"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Sidebar_Menu } from "@/constants/menu.constants"
import { can } from "@/shared/domain/authorization/permission-statement"
import { type AuthUsuario } from "@/types/auth.types"
import { type ComponentProps } from "react"

interface SidebarAppProps extends ComponentProps<typeof Sidebar> {
  usuario: AuthUsuario
}

export function SiderbarApp({ usuario, ...props }: SidebarAppProps) {
  const menu = Sidebar_Menu.filter(
    (item) => !item.permission || can(usuario.permissions, item.permission)
  )

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <LogoSidebar />
      </SidebarHeader>

      <SidebarContent>
        <NavMenu menu={menu} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser usuario={usuario} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
