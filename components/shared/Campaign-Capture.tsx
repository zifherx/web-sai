"use client"

import { captureCampaignAttribution } from "@/shared/infrastructure/analytics/campaign-attribution"
import { useEffect } from "react"

export function CampaignCapture() {
  useEffect(() => {
    captureCampaignAttribution(window.location.search)
  }, [])

  return null
}
