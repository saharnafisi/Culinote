/** Join conditional class names. Tailwind strings only; no runtime CSS. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
