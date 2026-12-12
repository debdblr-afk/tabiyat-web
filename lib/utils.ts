import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function lowerFirst(value: string) {
  return value.length ? value[0].toLowerCase() + value.slice(1) : value;
}

export function stripPeriod(value: string) {
  return value.trim().replace(/[.!?]+$/, "");
}
