export function parseJwtExp(token) {
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;

    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), "="));
    const parsed = JSON.parse(json);

    if (typeof parsed.exp !== "number") return null;
    return parsed.exp;
  } catch {
    return null;
  }
}

export function isExpired(token) {
  const exp = parseJwtExp(token);
  if (!exp) return true;
  return Date.now() >= exp * 1000;
}
