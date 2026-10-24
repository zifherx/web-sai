import {
  DEFAULT_OG_IMAGE,
  IS_PRODUCTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/site"
import type { Metadata } from "next"

const DEFAULT_TITLE = "Automotores Inka | Concesionario Multimarca Perú"
const DEFAULT_DESCRIPTION =
  "Concesionario multimarca en Lima, Trujillo, Chimbote y Chiclayo. Autos nuevos Hyundai, Changan, Mazda, Subaru, Renault, JAC y más. Financiamiento y taller autorizado."

const googleVerification = process.env.GOOGLE_SITE_VERIFICATION

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    template: `%s — ${SITE_NAME}`,
    default: DEFAULT_TITLE,
  },
  description: DEFAULT_DESCRIPTION,

  applicationName: SITE_NAME,
  creator: "Ziphonex Tech",
  referrer: "origin-when-cross-origin",

  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },

  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },

  robots: IS_PRODUCTION
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      }
    : { index: false, follow: false },

  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
}
