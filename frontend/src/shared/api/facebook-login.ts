import { API_URL } from "./base";
import { createOAuthState } from "./oauth-state";

export async function startFacebookLogin(returnTo: string, linkAccount = false) {
  const response = await fetch(`${API_URL}/api/auth/facebook/`, { cache: "no-store" });
  if (!response.ok) throw new Error("Facebook sign-in is unavailable.");

  const { client_id, redirect_uri, version } = await response.json();
  const callback = new URL(redirect_uri);
  if (callback.origin !== window.location.origin) {
    if (linkAccount) throw new Error(`Open ${callback.origin} and sign in there to connect Facebook.`);
    window.location.assign(new URL("/login", callback.origin));
    return;
  }

  const dialog = new URL(`https://www.facebook.com/${version}/dialog/oauth`);
  dialog.search = new URLSearchParams({
    client_id,
    redirect_uri,
    response_type: "code",
    scope: "email,public_profile",
    auth_type: "rerequest",
    state: createOAuthState("facebook", returnTo, linkAccount),
  }).toString();
  window.location.assign(dialog);
}
