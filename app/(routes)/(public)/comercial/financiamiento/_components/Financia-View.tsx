"use client"

import { Step1Marca } from "@/app/(routes)/(public)/comercial/financiamiento/_components/Step1-Marca"
import { Step2Modelo } from "@/app/(routes)/(public)/comercial/financiamiento/_components/Step2-Modelo"
import { Step3Sede } from "@/app/(routes)/(public)/comercial/financiamiento/_components/Step3-Sede"
import { Step4Contacto } from "@/app/(routes)/(public)/comercial/financiamiento/_components/Step4-Contacto"
import { WizardSidebar } from "@/app/(routes)/(public)/comercial/financiamiento/_components/Wizard-Sidebar"
import { BreadcrumbFinanciamiento } from "@/components/shared/Breadcrumb-Financiamiento"
import {
  type Step1Data,
  type Step2Data,
  type Step3Data,
  type Step4Data,
} from "@/constants"
import { useCrearCotizacion } from "@/hooks"
import { toastError, toastSuccess } from "@/lib/toast-helpers"
import { analytics } from "@/shared/infrastructure/analytics/analytics.factory"
import { resolveCampaignAttribution } from "@/shared/infrastructure/analytics/campaign-attribution"
import { type FINANCIAMIENTO_VIEW_PROPS } from "@/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

export function FinanciamientoView({
  initialMarcaId = "",
  initialMarcaSlug = "",
  initialMarcaNombre = "",
  initialMarcaIdNovaly = 0,
  initialVehiculoId = "",
  initialVehiculoSlug = "",
  initialVehiculoNombre = "",
  initialPrecioBase = 0,
  initialSedeId = "",
  initialSedeNombre = "",
  initialSedeCiudad = "",
  initialUtmSource = "",
  initialUtmMedium = "",
  initialUtmCampaign = "",
  initialUtmTerm = "",
  initialUtmContent = "",
}: FINANCIAMIENTO_VIEW_PROPS) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const queryString = searchParams.toString()
  const fullPath = queryString ? `${pathname}?${queryString}` : pathname

  const hasPartialPreselection = Boolean(initialMarcaId && initialVehiculoId)
  const hasFullPreselection = Boolean(
    initialMarcaId && initialVehiculoId && initialSedeId
  )

  const [currentStep, setCurrentStep] = useState<number>(
    hasFullPreselection ? 4 : hasPartialPreselection ? 3 : 1
  )

  // Datos acumulados de cada paso
  const [step1Data, setStep1Data] = useState<Step1Data | null>(
    hasPartialPreselection
      ? {
          marcaId: initialMarcaId,
          marcaSlug: initialMarcaSlug,
          marcaNombre: initialMarcaNombre,
          marcaIdNovaly: initialMarcaIdNovaly,
        }
      : null
  )
  const [step2Data, setStep2Data] = useState<Step2Data | null>(
    hasPartialPreselection
      ? {
          vehiculoId: initialVehiculoId,
          vehiculoSlug: initialVehiculoSlug,
          vehiculoNombre: initialVehiculoNombre,
          precioBase: initialPrecioBase,
        }
      : null
  )
  const [step3Data, setStep3Data] = useState<Step3Data | null>(
    initialSedeId
      ? {
          sedeId: initialSedeId,
          sedeNombre: initialSedeNombre,
          sedeCiudad: initialSedeCiudad,
          sedeIdTiendaNovaly: 0,
        }
      : null
  )

  const goToStep = (step: number) => setCurrentStep(step)
  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, 4))
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1))

  const handleStep1 = (data: Step1Data) => {
    setStep1Data(data)
    if (step1Data?.marcaId !== data.marcaId) {
      setStep2Data(null)
      setStep3Data(null)
    }
    nextStep()
  }

  const handleStep2 = (data: Step2Data) => {
    setStep2Data(data)
    nextStep()
  }

  const handleStep3 = (data: Step3Data) => {
    setStep3Data(data)
    nextStep()
  }

  const { mutate: crearCotizacion, isPending } = useCrearCotizacion({
    onSuccess: (resultado) => {
      toastSuccess.cotizacion()
      analytics.track({
        name: "cotizacion_submit",
        module: "cotizacion",
        eventId: resultado.id,
        payload: {
          cotizacion_id: resultado.id,
          marca: step1Data?.marcaNombre ?? "",
          modelo: step2Data?.vehiculoNombre ?? "",
          sede: step3Data?.sedeCiudad ?? "",
        },
      })
      router.push(`/comercial/financiamiento/gracias?id=${resultado.id}`)
    },
    onError: (err) => {
      toastError.cotizacion(err.message)
      console.error(
        "[FinanciamientoView] Error al crear cotización",
        err.message
      )
    },
    onNovalySync: ({ success, error }) => {
      analytics.track({
        name: success ? "novaly_sync_success" : "novaly_sync_error",
        module: "novaly",
        payload: { origen_modulo: "cotizacion", ...(error ? { error } : {}) },
      })
    },
  })

  const handleStep4 = (data: Step4Data) => {
    if (!step2Data || !step3Data) return

    const campaign = resolveCampaignAttribution({
      utmSource: initialUtmSource,
      utmMedium: initialUtmMedium,
      utmCampaign: initialUtmCampaign,
      utmTerm: initialUtmTerm,
      utmContent: initialUtmContent,
    })

    crearCotizacion({
      // Cliente
      nombres: data.nombres,
      tipoDocumento: data.tipoDocumento,
      numeroDocumento: data.numeroDocumento,
      celular: data.celular,
      email: data.email,
      usoDatosPersonales: data.aceptaPolitica,
      aceptaPromociones: data.autorizaMarketing ?? false,

      // Datos de la cotización
      vehiculoId: step2Data.vehiculoId,
      sedeId: step3Data.sedeId,
      ciudad: step3Data.sedeCiudad,
      intencionCompra: data.intencionCompra,
      ...campaign,
      urlCampana: fullPath,
      _novaly: {
        marcaNombre: step1Data?.marcaNombre ?? "",
        vehiculoNombre: step2Data.vehiculoNombre,
        idMarca: step1Data?.marcaIdNovaly ?? 0,
        idTienda: step3Data.sedeIdTiendaNovaly ?? 0,
        utm: campaign.utmSource ?? "",
        utmSource: campaign.utmSource,
        utmMedium: campaign.utmMedium,
        utmCampaign: campaign.utmCampaign,
        utmTerm: campaign.utmTerm,
      },
    })
  }

  const stepsCompleted = {
    1: !!step1Data,
    2: !!step2Data,
    3: !!step3Data,
    4: false,
  }

  return (
    <div className="min-h-screen bg-sky-custom-50">
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        {/* Breadcrumb */}
        <BreadcrumbFinanciamiento />

        {/* Heading */}
        <div className="mb-10 text-center">
          <h1 className="font-headOffice-bold text-4xl text-gray-custom-900 md:text-5xl">
            Encuentra tu <span className="text-sky-custom-500">Auto Ideal</span>
          </h1>

          <p className="mt-2 font-textOffice-regular text-base text-gray-custom-700">
            Te ayudamos a encontrar el vehículo perfecto en simples pasos
          </p>

          {/* Banner de preselección completa */}
          {hasFullPreselection && step1Data && step2Data && step3Data && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-custom-100 px-5 py-2.5">
              <span className="font-textOffice-regular text-sm text-sky-custom-500">
                ✅ Preseleccionado:
              </span>

              <span className="font-headOffice-medium text-sm text-sky-custom-500">
                {step1Data.marcaNombre} - {step2Data.vehiculoNombre} ·{" "}
                {step3Data.sedeCiudad}
              </span>

              <span className="font-textOffice-regular text-xs text-gray-custom-700">
                · Solo completa tus datos
              </span>
            </div>
          )}
        </div>

        {/* Layout: sidebar + contenido */}
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          {/* Sidebar de progreso */}
          <WizardSidebar
            currentStep={currentStep}
            stepsCompleted={stepsCompleted}
            onStepClick={goToStep}
          />

          {/* Panel de contenido */}
          <div className="flex-1 overflow-hidden rounded-2xl bg-white shadow-sm">
            {currentStep === 1 && (
              <Step1Marca onNext={handleStep1} initialData={step1Data} />
            )}
            {currentStep === 2 && step1Data && (
              <Step2Modelo
                marca={step1Data}
                onNext={handleStep2}
                onBack={prevStep}
                initialData={step2Data}
              />
            )}
            {currentStep === 3 && step1Data && step2Data && (
              <Step3Sede
                onNext={handleStep3}
                onBack={prevStep}
                initialData={step3Data}
                marcaNombre={step1Data.marcaNombre}
              />
            )}
            {currentStep === 4 && step1Data && step2Data && step3Data && (
              <Step4Contacto
                resumen={{ ...step1Data, ...step2Data, ...step3Data }}
                onSubmit={handleStep4}
                onBack={prevStep}
                isLoading={isPending}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
