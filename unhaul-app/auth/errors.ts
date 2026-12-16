/**
 * Turn Supabase / network failures into short, non-technical messages.
 * Unknown errors fall back to a generic message instead of raw server text.
 */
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
  const text = `${code} ${raw}`.toLowerCase();

  if (
    text.includes("network request failed") ||
    text.includes("failed to fetch") ||
    text.includes("fetch failed") ||
    text.includes("timeout") ||
    text.includes("authretryablefetcherror")
  )
    return "You appear to be offline or the service is unreachable. Check your connection and try again. Your records on this phone are safe.";
  if (text.includes("invalid login credentials") || code === "invalid_credentials")
    return "That email and password don’t match an account. Check them and try again.";
  if (text.includes("email not confirmed") || code === "email_not_confirmed")
    return "Please confirm your email address first, using the link we sent.";
  if (
    text.includes("user already registered") ||
    code === "user_already_exists" ||
    code === "email_exists"
  )
    return "An account already uses this email. Try logging in instead.";
  if (
    code === "weak_password" ||
    text.includes("password should be") ||
    text.includes("weak password")
  )
    return "Choose a stronger password: at least 8 characters, mixing letters and numbers.";
  if (
    status === 429 ||
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    text.includes("rate limit")
  )
    return "Too many attempts. Please wait a few minutes before trying again.";
  if (code === "same_password")
    return "Your new password must be different from the old one.";
  if (code === "session_not_found" || code === "refresh_token_not_found" || text.includes("jwt expired"))
    return "Your sign-in has expired. Please log in again.";
  if (code === "email_address_invalid" || text.includes("invalid email"))
    return "Enter a valid email address.";
  if (code === "signup_disabled")
    return "New account registration is currently closed.";
  if (status >= 500) return "The account service is having trouble. Please try again later.";
  return fallback;
}
