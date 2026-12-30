"use client"

import { RolSelect } from "@/app/(routes)/(cms)/cms/usuarios/_components/Rol-Select"
import { SedesSelector } from "@/app/(routes)/(cms)/cms/usuarios/_components/Sedes-Selector"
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { useCreateUsuario } from "@/hooks/mutations/use-usuarios.mutations"
import { useRoles } from "@/hooks/queries/use-usuarios"
import { cn } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { Tag } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

const createUsuarioFormSchema = z.object({
  email: z.email("Ingresa un correo válido"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  nombre: z.string().min(2, "Ingresa el nombre completo"),
  rol: z.string().min(1, "Selecciona un rol"),
  sedeIds: z.array(z.string()),
})

type CreateUsuarioFormValues = z.infer<typeof createUsuarioFormSchema>

export function CreateUsuarioDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const createUsuario = useCreateUsuario()
  const { data: roles } = useRoles(open)

  const form = useForm<CreateUsuarioFormValues>({
    resolver: zodResolver(createUsuarioFormSchema),
    defaultValues: {
      email: "",
      password: "",
      nombre: "",
      rol: "",
      sedeIds: [],
    },
  })

  const rolSeleccionado = roles?.find((r) => r.key === form.watch("rol"))
  const isSubmitting = form.formState.isSubmitting || createUsuario.isPending

  function onSubmit(values: CreateUsuarioFormValues) {
    if (rolSeleccionado?.sedeScoped && values.sedeIds.length === 0) {
      form.setError("sedeIds", {
        message: "Este rol trabaja por sede: selecciona al menos una",
      })
      return
    }
    createUsuario.mutate(
      {
        ...values,
        sedeIds: rolSeleccionado?.sedeScoped ? values.sedeIds : [],
      },
      {
        onSuccess: () => {
          form.reset()
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nuevo usuario</DialogTitle>
          <DialogDescription>
            El usuario podrá iniciar sesión de inmediato con estas credenciales.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Controller
            control={form.control}
            name="nombre"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel
                  htmlFor="input-nombre"
                  className="font-headOffice-medium text-blue-custom-500"
                >
                  Nombre completo
                </FieldLabel>
                <InputGroup
                  className={cn(
                    "h-12 rounded-lg border border-blue-custom-500 bg-white",
                    "text-blue-custom-500",
                    "focus:border-2 focus:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-sky-custom-500",
                    isSubmitting ? "cursor-not-allowed opacity-50" : ""
                  )}
                >
                  <InputGroupInput
                    {...field}
                    id="input-nombre"
                    placeholder="Don Omar"
                    type="text"
                    autoComplete="off"
                    disabled={isSubmitting}
                  />
                  <InputGroupAddon>
                    <Tag size={16} />
                  </InputGroupAddon>
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="input-email">Correo</FieldLabel>
                <InputGroup>
                  <InputGroupInput id="input-email" type="email" {...field} />
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="input-password">
                  Contraseña temporal
                </FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="input-password"
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </InputGroup>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="rol"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel
                  htmlFor="input-rol"
                  className="font-headOffice-medium text-blue-custom-500"
                >
                  Rol
                </FieldLabel>
                <RolSelect
                  id="input-rol"
                  roles={roles}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  invalid={fieldState.invalid}
                />
                {rolSeleccionado && (
                  <FieldDescription>
                    {rolSeleccionado.description}
                  </FieldDescription>
                )}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {rolSeleccionado?.sedeScoped && (
            <Controller
              control={form.control}
              name="sedeIds"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="font-headOffice-medium text-blue-custom-500">
                    Sedes
                  </FieldLabel>
                  <SedesSelector
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                    invalid={fieldState.invalid}
                  />
                  <FieldDescription>
                    Solo verá las citas, cotizaciones y reclamos de estas sedes.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {createUsuario.isPending ? "Creando..." : "Crear usuario"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
