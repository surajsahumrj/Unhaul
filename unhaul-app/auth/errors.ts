/**
 * Turn Supabase / network failures into short, non-technical messages.
 * Unknown errors fall back to a generic message instead of raw server text.
 */
function diagnosticToken(value: unknown): string | null {
  return typeof value === "string" &&
    /^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/.test(value)
    ? value
    : null;
}

export function authDiagnostic(cause: unknown): string | null {
  if (!cause || typeof cause !== "object") {
    return cause instanceof Error
      ? `type=${diagnosticToken(cause.name) ?? "Error"}`
      : null;
  }

  const error = cause as {
    code?: unknown;
    status?: unknown;
    statusCode?: unknown;
    name?: unknown;
  };
  const code = diagnosticToken(error.code);
  const statusValue = error.status ?? error.statusCode;
  const status =
    typeof statusValue === "number" && Number.isInteger(statusValue)
      ? statusValue
      : typeof statusValue === "string" && /^\d{3}$/.test(statusValue)
        ? Number(statusValue)
        : null;
  const details: string[] = [];
  if (code) details.push(`code=${code}`);
  if (status !== null && status >= 100 && status <= 599)
    details.push(`HTTP ${status}`);
  if (details.length === 0) {
    const type = diagnosticToken(
      cause instanceof Error ? cause.name : error.name,
    );
    if (type) details.push(`type=${type}`);
  }
  return details.length ? details.join(" · ") : null;
}

export function friendlyAuthError(cause: unknown, fallback: string): string {
  const raw =
    cause instanceof Error
      ? cause.message
      : typeof cause === "object" && cause && "message" in cause
        ? String((cause as { message: unknown }).message)
        : "";
  const code =
    typeof cause === "object" && cause && "code" in cause
      ? String((cause as { code: unknown }).code)
      : "";
  const status =
    typeof cause === "object" && cause && "status" in cause
      ? Number((cause as { status: unknown }).status)
      : 0;
  if (raw === "schema-unavailable")
    return "Cloud setup is incomplete. Changes remain on this phone. Tap Sync now after setup.";
  const text = `${code} ${raw}`.toLowerCase();

  if (status === 429 || code.startsWith("over_") || text.includes("rate limit"))
    return "Too many requests. Wait a few minutes and try again.";
  if (
    code === "email_address_not_authorized" ||
    code === "email_provider_disabled"
  )
    return "Email delivery is restricted by the provider. Contact the app team to enable email delivery.";
  if (/sending.*(email|mail)|smtp|mail delivery|hook_timeout/.test(text))
    return "The email service couldn’t process your request. Try again later.";
  if (
    code === "otp_expired" ||
    code === "flow_state_expired" ||
    code === "bad_code_verifier"
  )
    return "This link is invalid or expired. Request a new link on this phone.";
  if (
    code === "session_expired" ||
    code === "refresh_token_already_used" ||
    code === "bad_jwt"
  )
    return "Your session expired. Log in again.";
  if (status >= 500)
    return "The account service is temporarily unavailable. Please try again later.";
  if (
    text.includes("network request failed") ||
    text.includes("failed to fetch") ||
    text.includes("fetch failed") ||
    text.includes("timeout") ||
    text.includes("authretryablefetcherror")
  )
    return "You appear to be offline or the service is unreachable. Check your connection and try again. Your records on this phone are safe.";
  if (
    text.includes("invalid login credentials") ||
    code === "invalid_credentials"
  )
    return "Invalid email or password. Check both and try again.";
  if (text.includes("email not confirmed") || code === "email_not_confirmed")
    return "Verify your email before logging in. You can request another confirmation link.";
  if (
    text.includes("user already registered") ||
    code === "user_already_exists" ||
    code === "email_exists" ||
    code === "user_not_found" ||
    code === "user_banned"
  )
    return "Unable to complete this request. Check your details or try signing in again.";
  if (
    code === "weak_password" ||
    text.includes("password should be") ||
    text.includes("weak password")
  ) {
    const minimum = raw.match(/at least (\d+) characters/i)?.[1];
    const reasons =
      cause &&
      typeof cause === "object" &&
      "reasons" in cause &&
      Array.isArray(cause.reasons)
        ? cause.reasons
        : [];
    if (reasons.includes("pwned"))
      return "Choose a password that hasn’t appeared in a data breach.";
    if (minimum) return "Use at least " + minimum + " characters.";
    return "Choose a stronger password. Try more characters and a mix of letters, numbers and symbols.";
  }
  if (code === "same_password")
    return "Your new password must be different from the old one.";
  if (
    code === "session_not_found" ||
    code === "refresh_token_not_found" ||
    text.includes("jwt expired")
  )
    return "Your sign-in has expired. Please log in again.";
  if (code === "email_address_invalid" || text.includes("invalid email"))
    return "Enter a valid email address.";
  if (code === "signup_disabled")
    return "New account registration is currently closed.";
  return fallback;
}
