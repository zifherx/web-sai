"use client"

import { SedeMarcasSelector } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Marcas-Selector"
import { MediaImageField } from "@/components/media/Media-Image-Field"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useCreateSede,
  useUpdateSede,
} from "@/hooks/mutations/use-sede.mutations"
import { cn } from "@/lib/utils"
import {
  SEDE_FIELD_TAB,
  type SedeFormInput,
  type SedeFormValues,
  sedeFormSchema,
  slugify,
} from "@/lib/validations/sede.schema"
import { type SedePayload, type SedeType } from "@/types"
import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import {
  type Control,
  Controller,
  type FieldPath,
  type FieldErrors,
  useForm,
} from "react-hook-form"

type Tab = "general" | "horarios" | "contacto" | "marcas"

const TABS: { value: Tab; label: string }[] = [
  { value: "general", label: "General" },
  { value: "horarios", label: "Horarios" },
  { value: "contacto", label: "Ubicación y contacto" },
  { value: "marcas", label: "Marcas" },
]

function toFormValues(sede: SedeType | null): SedeFormInput {
  return {
    name: sede?.name ?? "",
    slug: sede?.slug ?? "",
    codexHR: sede?.codexHR ?? "",
    idTiendaNovaly: sede?.idTiendaNovaly ?? 0,
    imageUrl: sede?.imageUrl ?? "",
    ciudad: sede?.ciudad ?? "",
    address: sede?.address ?? "",
    horarioVentas: {
      scheduleRegular: sede?.horarioVentas.scheduleRegular ?? "",
      scheduleExtended: sede?.horarioVentas.scheduleExtended ?? "",
    },
    horarioTaller: {
      scheduleRegular: sede?.horarioTaller.scheduleRegular ?? "",
      scheduleExtended: sede?.horarioTaller.scheduleExtended ?? "",
    },
    linkHowArrived: sede?.linkHowArrived ?? "",
    coordenadasMapa: {
      latitud: sede?.coordenadasMapa.latitud ?? "",
      longitud: sede?.coordenadasMapa.longitud ?? "",
    },
    celularCitas: sede?.celularCitas ?? "",
    correoCitas: sede?.correoCitas ?? "",
    isTaller: sede?.isTaller ?? false,
    isActive: sede?.isActive ?? true,
    marcasDisponiblesVentas:
      sede?.marcasDisponiblesVentas.map((m) => m.id) ?? [],
    marcasDisponiblesTaller:
      sede?.marcasDisponiblesTaller.map((m) => m.id) ?? [],
  }
}

function toPayload(values: SedeFormValues): SedePayload {
  return {
    ...values,
    slug: values.slug || slugify(values.name),
    codexHR: values.codexHR.toLowerCase(),
    // Si no es taller, no se guardan marcas ni horario de taller.
    horarioTaller: values.isTaller
      ? values.horarioTaller
      : { scheduleRegular: "", scheduleExtended: "" },
    marcasDisponiblesTaller: values.isTaller
      ? values.marcasDisponiblesTaller
      : [],
  }
}

function tabsWithErrors(errors: FieldErrors<SedeFormInput>): Set<Tab> {
  return new Set(
    Object.keys(errors)
      .map((key) => SEDE_FIELD_TAB[key])
      .filter((tab): tab is Tab => Boolean(tab))
  )
}

interface SedeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sede: SedeType | null
}

export function SedeFormDialog({
  open,
  onOpenChange,
  sede,
}: SedeFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {sede ? `Editar ${sede.name}` : "Nueva sede"}
          </DialogTitle>
          <DialogDescription>
            {sede
              ? "Los cambios se publican en el sitio en unos minutos."
              : "Completa los datos del concesionario o taller."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <SedeForm
            key={sede?.id ?? "nueva"}
            sede={sede}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function SedeForm({
  sede,
  onDone,
}: {
  sede: SedeType | null
  onDone: () => void
}) {
  const createMutation = useCreateSede()
  const updateMutation = useUpdateSede()
  const isPending = createMutation.isPending || updateMutation.isPending
  const [tab, setTab] = useState<Tab>("general")
  const [slugTouched, setSlugTouched] = useState(Boolean(sede))

  const form = useForm<SedeFormInput, unknown, SedeFormValues>({
    resolver: zodResolver(sedeFormSchema),
    defaultValues: toFormValues(sede),
    mode: "onTouched",
  })
  const { control, watch, setValue, formState } = form
  const isTaller = watch("isTaller")
  const errorTabs = tabsWithErrors(formState.errors)

  function onSubmit(values: SedeFormValues) {
    const payload = toPayload(values)
    if (sede) {
      updateMutation.mutate(
        { id: sede.id, data: payload },
        { onSuccess: onDone }
      )
    } else {
      createMutation.mutate(payload, { onSuccess: onDone })
    }
  }

  function onInvalid(errors: FieldErrors<SedeFormInput>) {
    const first = TABS.find((t) => tabsWithErrors(errors).has(t.value))
    if (first) setTab(first.value)
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, onInvalid)}
      className="flex min-h-0 flex-1 flex-col gap-4"
      noValidate
    >
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as Tab)}
        className="flex min-h-0 flex-1 flex-col"
      >
        <TabsList className="flex-wrap">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="gap-1.5">
              {t.label}
              {errorTabs.has(t.value) && (
                <span
                  className="h-2 w-2 rounded-full bg-destructive"
                  aria-label="con errores"
                />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="min-h-0 flex-1 overflow-y-auto px-1 py-2">
          <TabsContent value="general" className="grid gap-4 sm:grid-cols-2">
            <TextField
              control={control}
              name="name"
              label="Nombre"
              placeholder="Automotores Inka - Trujillo Av. España"
              disabled={isPending}
              onValueChange={(v) => {
                if (!slugTouched) setValue("slug", slugify(v))
              }}
            />
            <TextField
              control={control}
              name="slug"
              label="Slug"
              placeholder="trujillo-av-espana"
              description="Se genera desde el nombre; se usa en la URL de la sede."
              disabled={isPending}
              onValueChange={() => setSlugTouched(true)}
            />
            <TextField
              control={control}
              name="codexHR"
              label="Código HR"
              placeholder="tru01"
              description="Código de la sede en el sistema HR (lo usan los reclamos)."
              disabled={isPending}
            />
            <TextField
              control={control}
              name="idTiendaNovaly"
              label="ID tienda Novaly"
              type="number"
              description="Entre 0 y 15. Se envía con cada lead a Novaly."
              disabled={isPending}
            />
            <TextField
              control={control}
              name="ciudad"
              label="Ciudad"
              placeholder="Trujillo"
              disabled={isPending}
            />
            <TextField
              control={control}
              name="address"
              label="Dirección"
              placeholder="Av. España 1234"
              disabled={isPending}
            />

            <Controller
              control={control}
              name="imageUrl"
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="sm:col-span-2"
                >
                  <FieldLabel>Imagen</FieldLabel>
                  <MediaImageField
                    value={field.value}
                    onChange={(url) => field.onChange(url)}
                    disabled={isPending}
                    pickerTitle="Imagen de la sede"
                  />
                  <FieldDescription>
                    Opcional. Sin imagen se usa la imagen por defecto de sede.
                  </FieldDescription>
                </Field>
              )}
            />

            <SwitchField
              control={control}
              name="isActive"
              label="Sede activa"
              description="Visible en Ubícanos y en los formularios del sitio."
              disabled={isPending}
            />
            <SwitchField
              control={control}
              name="isTaller"
              label="Tiene taller"
              description="Aparece en Talleres y en Separa tu cita."
              disabled={isPending}
            />
          </TabsContent>

          <TabsContent value="horarios" className="grid gap-4 sm:grid-cols-2">
            <p className="text-sm font-medium sm:col-span-2">Ventas</p>
            <TextField
              control={control}
              name="horarioVentas.scheduleRegular"
              label="Horario regular"
              placeholder="Lun a Vie 9:00 a 19:00"
              disabled={isPending}
            />
            <TextField
              control={control}
              name="horarioVentas.scheduleExtended"
              label="Horario extendido"
              placeholder="Sáb 9:00 a 13:00"
              disabled={isPending}
            />
            <p
              className={cn(
                "text-sm font-medium sm:col-span-2",
                !isTaller && "text-muted-foreground"
              )}
            >
              Taller {!isTaller && "(activa «Tiene taller» en General)"}
            </p>
            <TextField
              control={control}
              name="horarioTaller.scheduleRegular"
              label="Horario regular"
              placeholder="Lun a Vie 8:00 a 18:00"
              disabled={isPending || !isTaller}
            />
            <TextField
              control={control}
              name="horarioTaller.scheduleExtended"
              label="Horario extendido"
              placeholder="Sáb 8:00 a 12:00"
              disabled={isPending || !isTaller}
            />
          </TabsContent>

          <TabsContent value="contacto" className="grid gap-4 sm:grid-cols-2">
            <TextField
              control={control}
              name="coordenadasMapa.latitud"
              label="Latitud"
              placeholder="-8.1116"
              description="La usa el mapa de Ubícanos."
              disabled={isPending}
            />
            <TextField
              control={control}
              name="coordenadasMapa.longitud"
              label="Longitud"
              placeholder="-79.0288"
              disabled={isPending}
            />
            <div className="sm:col-span-2">
              <TextField
                control={control}
                name="linkHowArrived"
                label="Enlace «Cómo llegar»"
                placeholder="https://maps.app.goo.gl/..."
                disabled={isPending}
              />
            </div>
            <TextField
              control={control}
              name="celularCitas"
              label="Celular de citas (WhatsApp)"
              placeholder="51987654321"
              description="Con código de país, sin espacios."
              disabled={isPending}
            />
            <TextField
              control={control}
              name="correoCitas"
              label="Correo de citas"
              type="email"
              placeholder="citas.trujillo@automotoresinka.pe"
              disabled={isPending}
            />
          </TabsContent>

          <TabsContent value="marcas" className="space-y-5">
            <Controller
              control={control}
              name="marcasDisponiblesVentas"
              render={({ field }) => (
                <Field>
                  <FieldLabel>Marcas en ventas</FieldLabel>
                  <SedeMarcasSelector
                    label="Marcas en ventas"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                  />
                </Field>
              )}
            />
            {isTaller && (
              <Controller
                control={control}
                name="marcasDisponiblesTaller"
                render={({ field }) => (
                  <Field>
                    <FieldLabel>Marcas atendidas en taller</FieldLabel>
                    <SedeMarcasSelector
                      label="Marcas en taller"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isPending}
                    />
                  </Field>
                )}
              />
            )}
          </TabsContent>
        </div>
      </Tabs>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onDone}
          disabled={isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : sede ? "Guardar cambios" : "Crear sede"}
        </Button>
      </DialogFooter>
    </form>
  )
}

type InputFieldName = Exclude<
  FieldPath<SedeFormInput>,
  | "isActive"
  | "isTaller"
  | "marcasDisponiblesVentas"
  | "marcasDisponiblesTaller"
  | "horarioVentas"
  | "horarioTaller"
  | "coordenadasMapa"
  | `marcasDisponibles${string}.${number}`
>

function TextField({
  control,
  name,
  label,
  placeholder,
  description,
  type = "text",
  disabled,
  onValueChange,
}: {
  control: Control<SedeFormInput, unknown, SedeFormValues>
  name: InputFieldName
  label: string
  placeholder?: string
  description?: string
  type?: string
  disabled?: boolean
  onValueChange?: (value: string) => void
}) {
  const id = `sede-${name.replace(/\./g, "-")}`
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Input
            id={id}
            type={type}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={String(field.value ?? "")}
            onChange={(e) => {
              field.onChange(e.target.value)
              onValueChange?.(e.target.value)
            }}
          />
          {description && !fieldState.invalid && (
            <FieldDescription>{description}</FieldDescription>
          )}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

function SwitchField({
  control,
  name,
  label,
  description,
  disabled,
}: {
  control: Control<SedeFormInput, unknown, SedeFormValues>
  name: "isActive" | "isTaller"
  label: string
  description: string
  disabled?: boolean
}) {
  const id = `sede-${name}`
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <div className="space-y-0.5">
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <FieldDescription>{description}</FieldDescription>
          </div>
          <Switch
            id={id}
            checked={field.value}
            onCheckedChange={field.onChange}
            disabled={disabled}
          />
        </div>
      )}
    />
  )
}
