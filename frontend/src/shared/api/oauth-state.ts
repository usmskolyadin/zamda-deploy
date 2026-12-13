type Provider = "google" | "facebook";

export function createOAuthState(provider: Provider, returnTo: string, linkAccount = false) {
  const state = Array.from(crypto.getRandomValues(new Uint8Array(24)), byte =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  sessionStorage.setItem(`oauth:${provider}:${state}`, JSON.stringify({ returnTo, linkAccount }));
  return state;
}

export function consumeOAuthState(provider: Provider, state: string | null) {
  if (!state || !/^[a-f0-9]{48}$/.test(state)) return null;
  const key = `oauth:${provider}:${state}`;
  const saved = sessionStorage.getItem(key);
  sessionStorage.removeItem(key);
  if (!saved) return null;

  try {
    const { returnTo, linkAccount } = JSON.parse(saved);
    if (typeof returnTo !== "string") return null;
    const target = new URL(returnTo, window.location.origin);
    const path = target.pathname + target.search;
    if (target.origin !== window.location.origin || path.startsWith("//")) return null;
    return { returnTo: path, linkAccount: linkAccount === true };
  } catch {
    return null;
  }
}
