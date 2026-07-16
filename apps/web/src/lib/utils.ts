import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null) {
  if (!date) return ''
  return new Date(date).toLocaleDateString("sk-SK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function formatDateTime(date: string | Date | null) {
  if (!date) return ''
  return new Date(date).toLocaleDateString("sk-SK", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })
}

export function formatTime(date: string | Date | null) {
  if (!date) return ''
  return new Date(date).toLocaleTimeString("sk-SK", {
    hour: "2-digit",
    minute: "2-digit"
  })
}
