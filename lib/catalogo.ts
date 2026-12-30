import { type IPriceRange } from "@/types/catalogo.types"

export const parsePriceRange = (value: string): IPriceRange => {
  if (!value || value === "todos") return {}
  const [min, max] = value.split("_").map(Number)
  return { min, max }
}
