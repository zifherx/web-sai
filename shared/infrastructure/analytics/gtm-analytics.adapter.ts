import {
  type AnalyticsEvent,
  type IAnalyticsEventPort,
} from "@/shared/domain/ports/analytics-event.port"

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
  }
}

export class GtmAnalyticsAdapter implements IAnalyticsEventPort {
  track(event: AnalyticsEvent): void {
    if (typeof window === "undefined") return

    const push = () => {
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({
        event: event.name,
        event_module: event.module,
        ...event.payload,
      })
    }

    if (document.visibilityState === "hidden") {
      push()
      return
    }

    requestAnimationFrame(() => setTimeout(push, 0))
  }
}
