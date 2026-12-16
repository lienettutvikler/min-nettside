import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Slår sammen Tailwind-klasser uten konflikter (standard shadcn-hjelper). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
