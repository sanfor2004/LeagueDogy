/** Join class names, dropping anything falsy. The kit's only styling helper. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
