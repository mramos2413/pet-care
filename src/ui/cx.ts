// frontend/src/components/ui/cx.ts =========================================
export const cx = (...partes: Array<string | false | null | undefined>): string =>
  partes.filter(Boolean).join(' ');