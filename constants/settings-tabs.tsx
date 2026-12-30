import { MaintenanceToggleCard } from "@/components/site-settings/Maintenance-Toggle-Card"
import {
  can,
  type PermissionSet,
} from "@/shared/domain/authorization/permission-statement"
import { type SettingsTab } from "@/types/site-settings.types"
import { Wrench } from "lucide-react"

export const SETTINGS_TABS: SettingsTab[] = [
  {
    value: "mantenimiento",
    label: "Mantenimiento",
    description:
      "Reemplaza todo el sitio público por una página de mantenimiento",
    icon: Wrench,
    permission: { siteSettings: ["read"] },
    content: <MaintenanceToggleCard />,
  },
]

export function getVisibleSettingsTabs(
  permissions: PermissionSet
): SettingsTab[] {
  return SETTINGS_TABS.filter(
    (tab) => !tab.permission || can(permissions, tab.permission)
  )
}
