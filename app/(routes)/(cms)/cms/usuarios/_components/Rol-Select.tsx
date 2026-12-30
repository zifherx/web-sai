"use client"

import { InputGroup } from "@/components/ui/input-group"
import { cn, groupCn } from "@/lib/utils"
import { type Rol } from "@/types"

interface RolSelectProps {
  id: string
  roles: Rol[] | undefined
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  invalid?: boolean
}

export function RolSelect({
  id,
  roles,
  value,
  onChange,
  disabled,
  invalid,
}: RolSelectProps) {
  return (
    <InputGroup className={groupCn(!!invalid, !!disabled)}>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || !roles}
        aria-invalid={invalid}
        className={cn(
          "flex-1 cursor-pointer appearance-none bg-transparent px-2 py-2 sm:px-4",
          "font-textOffice-medium text-sm focus:outline-none",
          !value && "text-blue-custom-700"
        )}
      >
        <option value="" disabled>
          {roles ? "Selecciona un rol" : "Cargando roles..."}
        </option>
        {roles?.map((rol) => (
          <option key={rol.key} value={rol.key}>
            {rol.name}
            {rol.sedeScoped ? " (por sede)" : ""}
          </option>
        ))}
      </select>
    </InputGroup>
  )
}
