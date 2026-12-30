export const precioFormateadoUSD = (value: number) => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value)
}

export const precioFormateadoPEN = (value: number) => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(value)
}

export const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Lima",
})

export const getInitials = (nombre: string): string => {
  return (
    nombre
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      // Antes: `part[0].toUpperCase()` lanzaba TypeError con nombre vacío ("").
      .map((part) => (part[0] ?? "").toUpperCase())
      .join("")
  )
}
