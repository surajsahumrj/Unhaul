export type Mode = "login" | "register" | "recovery" | "reset" | "email";
export type Field = "email" | "password" | "confirmation";
export type Issues = Partial<Record<Field, string>>;

export function validate(
  mode: Mode,
  email: string,
  password = "",
  confirmation = "",
) {
  const issues: Issues = {};
  if (mode !== "reset") {
    const address = email.trim();
    const [local, domain] = address.split("@");
    if (!address) issues.email = "Enter your email address.";
    else if (
      address.length > 254 ||
      local.length > 64 ||
      !/^[^\s@.]+(?:\.[^\s@.]+)*@[^\s@]+\.[^\s@]+$/.test(address) ||
      !domain
        .split(".")
        .every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))
    )
      issues.email = "Enter an address like you@example.com.";
  }
  const creating = mode === "register" || mode === "reset";
  if ((creating || mode === "login") && !password)
    issues.password = "Enter your password.";
  else if (creating && Array.from(password).length < 8)
    issues.password = "Use at least 8 characters.";
  if (creating) {
    if (!confirmation) issues.confirmation = "Confirm your password.";
    else if (password !== confirmation)
      issues.confirmation = "Passwords do not match.";
  }
  return issues;
}

export function authCallback(url: string) {
  const parsed = new URL(url);
  const route = parsed.hostname || parsed.pathname.replace(/^\/+/, "");
  if (
    parsed.protocol !== "unhaul:" ||
    parsed.username ||
    parsed.password ||
    parsed.port ||
    (parsed.hostname && !["", "/"].includes(parsed.pathname)) ||
    !["account", "reset-password"].includes(route)
  )
    return null;
  const fragment = new URLSearchParams(parsed.hash.slice(1));
  const param = (name: string) =>
    parsed.searchParams.get(name) ?? fragment.get(name);
  if (param("error") || param("error_code")) throw Error("Invalid link");
  const code = param("code");
  const token = param("token_hash");
  const access = param("access_token");
  const refresh = param("refresh_token");
  const type = param("type");
  if (!code && !token && !access && !refresh) return null;
  const recovery = route === "reset-password";
  if (type && (type === "recovery") !== recovery) throw Error("Wrong callback");
  return { code, token, access, refresh, type, recovery };
}
