import "@/app/globals.css"
import { AuthTransitionOverlay } from "@/components/shared/Auth-Transition-Overlay"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import {
  dmSans,
  fontMono,
  hyundaiSansHeadBold,
  hyundaiSansHeadLight,
  hyundaiSansHeadMedium,
  hyundaiSansHeadRegular,
  hyundaiSansTextbold,
  hyundaiSansTextBoldItalic,
  hyundaiSansTextMedium,
  hyundaiSansTextMediumItalic,
  hyundaiSansTextRegular,
  hyundaiSansTextRegularItalic,
} from "@/fonts"
import { rootMetadata } from "@/lib/seo/root-metadata"
import { cn } from "@/lib/utils"
import { AuthTransitionProvider } from "@/providers/Auth-Transition.provider"
import { QueryProvider } from "@/providers/QueryProvider"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import Script from "next/script"
import NextTopLoader from "nextjs-toploader"

export const metadata = rootMetadata

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html suppressHydrationWarning className={cn("font-sans")}>
      <head>
        <Script id="gtm-init" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
          var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
          j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-${process.env.GOOGLE_GTM4}');`}
        </Script>
      </head>
      <body
        suppressHydrationWarning
        className={cn(
          "antialiased",
          fontMono.variable,
          "font-sans",
          dmSans.variable,
          hyundaiSansHeadBold.variable,
          hyundaiSansHeadMedium.variable,
          hyundaiSansHeadRegular.variable,
          hyundaiSansHeadLight.variable,
          hyundaiSansTextbold.variable,
          hyundaiSansTextMedium.variable,
          hyundaiSansTextRegular.variable,
          hyundaiSansTextBoldItalic.variable,
          hyundaiSansTextMediumItalic.variable,
          hyundaiSansTextRegularItalic.variable
        )}
      >
        <NextTopLoader
          color="#0ea5e9"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #0ea5e9, 0 0 5px #0ea5e9"
          zIndex={9999}
        />
        <QueryProvider>
          <AuthTransitionProvider>
            <TooltipProvider>{children}</TooltipProvider>
            <AuthTransitionOverlay />
          </AuthTransitionProvider>
        </QueryProvider>

        <Toaster
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{
            duration: 4000,
            classNames: {
              toast: "font-textOffice-regular",
              title: "font-textOffice-medium",
              description: "font-textOffice-regular text-xs",
            },
          }}
        />
        <Analytics />
        <SpeedInsights />
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=GTM-${process.env.GOOGLE_GTM4}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      </body>
    </html>
  )
}
