export function isSafeNext(next: string | null, origin: string): next is string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return false;
  }
  try {
    return new URL(next, origin).origin === origin;
  } catch {
    return false;
  }
}
