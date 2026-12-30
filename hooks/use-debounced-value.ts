import { useEffect, useState } from "react"

/** Devuelve `value` cuando deja de cambiar durante `delay` ms (búsquedas contra el API). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}
