"use client"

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
import { ROL_USUARIO_DESCRIPCION } from "@/constants/roles.constants"
import { useCreateUsuario } from "@/hooks/mutations/use-usuarios.mutations"
import { useSedes } from "@/hooks/queries/use-sede"
import { groupCn } from "@/lib/global.functions"
import { cn } from "@/lib/utils"
import { ROL_USUARIO_LABEL, ROLES_USUARIO } from "@/shared/domain/rol-usuario"
import { zodResolver } from "@hookform/resolvers/zod"
import { Tag } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

const createUsuarioFormSchema = z
  .object({
    email: z.email("Ingresa un correo válido"),
    password: z.string().min(8, "Mínimo 8 caracteres"),
    nombre: z.string().min(2, "Ingresa el nombre completo"),
    rol: z.enum(ROLES_USUARIO),
    sedeId: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.rol === "sede" && !data.sedeId) {
      ctx.addIssue({
        code: "custom",
        path: ["sedeId"],
        message: "Selecciona la sede del usuario",
      })
    }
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
  const { data: sedes, isLoading: sedesLoading } = useSedes()

  const form = useForm<CreateUsuarioFormValues>({
    resolver: zodResolver(createUsuarioFormSchema),
    defaultValues: {
      email: "",
      password: "",
      nombre: "",
      rol: "editor",
      sedeId: "",
    },
  })

  const rolSeleccionado = form.watch("rol")
  const isSubmitting = form.formState.isSubmitting || createUsuario.isPending

  function onSubmit({ sedeId, ...values }: CreateUsuarioFormValues) {
    const payload =
      values.rol === "sede" ? { ...values, sedeId } : { ...values }
    createUsuario.mutate(payload, {
      onSuccess: () => {
        form.reset()
        onOpenChange(false)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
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
                    form.formState.isSubmitting
                      ? "cursor-not-allowed opacity-50"
                      : ""
                  )}
                >
                  <InputGroupInput
                    {...field}
                    id="input-nombre"
                    placeholder="Don Omar"
                    type="text"
                    autoComplete="off"
                    disabled={form.formState.isSubmitting}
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
                <FieldLabel>Correo</FieldLabel>
                <InputGroup>
                  <InputGroupInput type="email" {...field} />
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
                <FieldLabel>Contraseña temporal</FieldLabel>
                <InputGroup>
                  <InputGroupInput type="password" {...field} />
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
                <InputGroup
                  className={groupCn(
                    fieldState.invalid,
                    form.formState.isSubmitting
                  )}
                >
                  <select
                    {...field}
                    id="input-rol"
                    disabled={form.formState.isSubmitting}
                    aria-invalid={fieldState.invalid}
                    className={cn(
                      "flex-1 cursor-pointer appearance-none bg-transparent px-2 py-2 sm:px-4",
                      "font-textOffice-medium text-sm focus:outline-none",
                      !field.value && "text-blue-custom-700"
                    )}
                  >
                    {ROLES_USUARIO.map((rol) => (
                      <option key={rol} value={rol}>
                        {ROL_USUARIO_LABEL[rol]}
                      </option>
                    ))}
                  </select>
                </InputGroup>
                <FieldDescription>
                  {ROL_USUARIO_DESCRIPCION[field.value]}
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {rolSeleccionado === "sede" && (
            <Controller
              control={form.control}
              name="sedeId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor="input-sede"
                    className="font-headOffice-medium text-blue-custom-500"
                  >
                    Sede
                  </FieldLabel>
                  <InputGroup
                    className={groupCn(
                      fieldState.invalid,
                      isSubmitting || sedesLoading
                    )}
                  >
                    <select
                      {...field}
                      id="input-sede"
                      disabled={isSubmitting || sedesLoading}
                      aria-invalid={fieldState.invalid}
                      className={cn(
                        "flex-1 cursor-pointer appearance-none bg-transparent px-2 py-2 sm:px-4",
                        "font-textOffice-medium text-sm focus:outline-none",
                        !field.value && "text-blue-custom-700"
                      )}
                    >
                      <option value="" disabled>
                        {sedesLoading
                          ? "Cargando sedes..."
                          : "Selecciona una sede"}
                      </option>
                      {sedes?.map((sede) => (
                        <option key={sede.id} value={sede.id}>
                          {sede.name} · {sede.ciudad}
                        </option>
                      ))}
                    </select>
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          )}

          <DialogFooter>
            <Button type="submit" disabled={createUsuario.isPending}>
              {createUsuario.isPending ? "Creando..." : "Crear usuario"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
