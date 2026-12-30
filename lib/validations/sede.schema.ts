import z from "zod"

const coordenada = (campo: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `La ${campo} es requerida`)
    .refine((v) => {
      const n = Number(v)
      return Number.isFinite(n) && n >= min && n <= max
    }, `La ${campo} debe ser un número entre ${min} y ${max}`)

/** Validación del formulario de sede (espejo del `CreateSedeSchema` del API). */
export const sedeFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "El nombre debe tener al menos 3 caracteres"),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]*$/, "Solo minúsculas, números y guiones"),
    codexHR: z.string().trim().min(3, "Debe tener al menos 3 caracteres"),
    idTiendaNovaly: z.coerce
      .number<string | number>()
      .int("Debe ser un número entero")
      .min(0, "Mínimo 0")
      .max(15, "Máximo 15"),
    imageUrl: z.string(),
    ciudad: z.string().trim().min(1, "La ciudad es requerida"),
    address: z.string().trim().min(1, "La dirección es requerida"),
    horarioVentas: z.object({
      scheduleRegular: z
        .string()
        .trim()
        .min(1, "El horario de ventas es requerido"),
      scheduleExtended: z.string().trim(),
    }),
    horarioTaller: z.object({
      scheduleRegular: z.string().trim(),
      scheduleExtended: z.string().trim(),
    }),
    linkHowArrived: z.url("Pega el enlace de Google Maps (https://...)"),
    coordenadasMapa: z.object({
      latitud: coordenada("latitud", -90, 90),
      longitud: coordenada("longitud", -180, 180),
    }),
    celularCitas: z
      .string()
      .trim()
      .regex(/^(\+?\d{7,15})?$/, "Solo dígitos, opcionalmente con +, 7 a 15"),
    correoCitas: z.email("Correo inválido"),
    isTaller: z.boolean(),
    isActive: z.boolean(),
    marcasDisponiblesVentas: z.array(z.string()),
    marcasDisponiblesTaller: z.array(z.string()),
  })
  .superRefine((data, ctx) => {
    if (data.isTaller && !data.horarioTaller.scheduleRegular) {
      ctx.addIssue({
        code: "custom",
        path: ["horarioTaller", "scheduleRegular"],
        message: "El horario de taller es requerido para un taller",
      })
    }
  })

export type SedeFormInput = z.input<typeof sedeFormSchema>
export type SedeFormValues = z.output<typeof sedeFormSchema>

/** Pestaña del formulario a la que pertenece cada campo (para marcar errores). */
export const SEDE_FIELD_TAB: Record<
  string,
  "general" | "horarios" | "contacto" | "marcas"
> = {
  name: "general",
  slug: "general",
  codexHR: "general",
  idTiendaNovaly: "general",
  imageUrl: "general",
  ciudad: "general",
  address: "general",
  isActive: "general",
  isTaller: "general",
  horarioVentas: "horarios",
  horarioTaller: "horarios",
  linkHowArrived: "contacto",
  coordenadasMapa: "contacto",
  celularCitas: "contacto",
  correoCitas: "contacto",
  marcasDisponiblesVentas: "marcas",
  marcasDisponiblesTaller: "marcas",
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}
