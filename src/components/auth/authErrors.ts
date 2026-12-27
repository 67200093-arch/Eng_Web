const MESSAGES: Record<string, string> = {
  invalid_credentials: "Wrong Gmail or password.",
  email_not_confirmed: "Confirm your email first. Check your inbox.",
  user_already_exists: "This Gmail already has an account.",
  email_exists: "This Gmail already has an account.",
  same_password: "That is already your password.",
  weak_password: "Choose a stronger password.",
  email_address_invalid: "Check the Gmail address.",
  over_email_send_rate_limit: "Too many sign-ups right now. Try again later.",
  over_request_rate_limit: "Too many tries. Wait a few minutes.",
};

export const NOT_CONFIGURED = "Supabase is not connected yet. See README.md.";

export function authErrorMessage(error: unknown) {
  const code = (error as { code?: string } | null)?.code ?? "";
  return MESSAGES[code] ?? "Can't connect. Please try again.";
}
