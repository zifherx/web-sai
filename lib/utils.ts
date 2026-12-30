import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const groupCn = (invalid: boolean, disabled: boolean) =>
  cn(
    "h-12 rounded-lg border bg-white",
    invalid ? "border-red-custom-500" : "border-blue-custom-500",
    disabled ? "cursor-not-allowed opacity-50" : ""
  )
