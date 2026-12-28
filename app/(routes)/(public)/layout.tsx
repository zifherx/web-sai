import { Footer } from "@/components/layout/Footer"
import { Navbar } from "@/components/layout/Navbar"
import { MaintenanceView } from "@/components/modules/(maintenance)/Maintenance-View"
import { FOOTER_CONSTANTS } from "@/constants"
import { siteSettingsQueries } from "@/modules/site-settings/presentation/site-settings.queries"
import { type ReactNode } from "react"

export default async function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const maintenance = await siteSettingsQueries.getMaintenanceStatus()

  if (maintenance.enabled) {
    return <MaintenanceView message={maintenance.message} />
  }

  return (
    <main>
      <Navbar />
      {children}
      <Footer {...FOOTER_CONSTANTS} />
    </main>
  )
}
