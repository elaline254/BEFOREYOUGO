export function getSafeLocalPath(
  value: string | null | undefined,
  fallback = "/account"
): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }

  try {
    const destination = new URL(value, "https://beforeyougo.invalid");
    if (destination.origin !== "https://beforeyougo.invalid") return fallback;
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}
