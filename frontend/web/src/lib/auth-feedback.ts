export type NoticeTone = "success" | "error" | "info";

export type AuthNotice = {
  tone: NoticeTone;
  title: string;
  detail?: string;
};

export type AuthAction =
  | "login"
  | "register"
  | "google-exchange"
  | "forgot-password"
  | "verify-link"
  | "verify-otp"
  | "resend-verification"
  | "reset-password"
  | "me";

export function extractServerMessage(data: unknown): string | null {
  if (typeof data === "string") {
    const trimmed = data.trim();
    return trimmed && trimmed.length <= 300 ? trimmed : null;
  }
  if (!data || typeof data !== "object") return null;

  const record = data as Record<string, unknown>;
  for (const key of ["detail", "message", "error", "title"]) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  if (record.errors && typeof record.errors === "object") {
    const first = Object.values(record.errors as Record<string, unknown>)
      .flat()
      .find((value) => typeof value === "string" && value.trim());
    if (typeof first === "string") return first.trim();
  }

  return null;
}

export function isValidEmail(value: string): boolean {
  const email = value.trim();
  if (!email || email.length > 254 || email.includes("..")) return false;
  const at = email.indexOf("@");
  if (at <= 0 || at !== email.lastIndexOf("@")) return false;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (local.length > 64 || local.startsWith(".") || local.endsWith(".")) return false;
  if (!/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(local)) return false;
  return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/.test(domain);
}

export function passwordRuleError(password: string): string | null {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[a-z]/.test(password)) return "Add a lowercase letter.";
  if (!/[A-Z]/.test(password)) return "Add an uppercase letter.";
  if (!/\d/.test(password)) return "Add a number.";
  return null;
}

export type FieldName = "firstName" | "lastName" | "email" | "password" | "confirmPassword" | "code";
export type FieldErrors = Partial<Record<FieldName, string>>;

const FIELD_KEYS: Record<string, FieldName> = {
  firstname: "firstName",
  "first-name": "firstName",
  lastname: "lastName",
  "last-name": "lastName",
  displayname: "firstName",
  email: "email",
  password: "password",
  newpassword: "password",
  "new-password": "password",
  confirmpassword: "confirmPassword",
  "confirm-password": "confirmPassword",
  code: "code",
  otp: "code",
};

export function extractFieldErrors(data: unknown): FieldErrors {
  if (!data || typeof data !== "object") return {};
  const record = data as Record<string, unknown>;
  const errors = record.errors;
  const out: FieldErrors = {};
  if (errors && typeof errors === "object") {
    for (const [rawKey, rawValue] of Object.entries(errors as Record<string, unknown>)) {
      const field = FIELD_KEYS[rawKey.toLowerCase()];
      if (!field || out[field]) continue;
      const first = (Array.isArray(rawValue) ? rawValue : [rawValue]).find(
        (value): value is string => typeof value === "string" && value.trim().length > 0,
      );
      if (first) out[field] = first.trim();
    }
  }
  if (Object.keys(out).length === 0) {
    const message = extractServerMessage(data);
    if (message) {
      const lower = message.toLowerCase();
      if (lower.includes("password")) out.password = message;
      else if (lower.includes("email")) out.email = message;
      else if (lower.includes("first name") || lower.includes("firstname")) out.firstName = message;
      else if (lower.includes("last name") || lower.includes("lastname")) out.lastName = message;
    }
  }
  return out;
}

export function invalidEmailNotice(): AuthNotice {
  return {
    tone: "error",
    title: "Enter a valid email address",
    detail: "Check for typos — it should look like amarajohn@gmail.com.",
  };
}

export function networkFailureNotice(error: unknown): AuthNotice {
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  return {
    tone: "error",
    title: offline ? "You're offline" : "We couldn't reach the server",
    detail: offline
      ? "Reconnect to the internet and try again."
      : "Check your connection and try again. If this keeps happening, the service may be temporarily unavailable.",
  };
}

export function failureNotice(status: number, action: AuthAction, data?: unknown): AuthNotice {
  const serverMessage = extractServerMessage(data);

  switch (status) {
    case 400:
      return {
        tone: "error",
        title: "Check the details you entered",
        detail: serverMessage ?? "Some information is missing or invalid. Please review it and try again.",
      };
    case 401:
      return {
        tone: "error",
        title: action === "login" ? "Incorrect email or password" : "Sign-in required",
        detail:
          action === "login"
            ? "Double-check your credentials, or reset your password."
            : serverMessage ?? "Please sign in again to continue.",
      };
    case 403:
      return {
        tone: "error",
        title: action === "login" ? "Email not verified yet" : "This action isn't allowed",
        detail:
          action === "login"
            ? "Check your inbox for the verification link, or request a new code."
            : serverMessage ?? "You don't have permission for this action.",
      };
    case 404:
      return {
        tone: "error",
        title: "We couldn't find that account or link",
        detail: serverMessage ?? "Check the details and try again, or request a fresh link.",
      };
    case 409:
      return {
        tone: "error",
        title: action === "register" ? "An account already exists" : "This request conflicts with an existing record",
        detail:
          serverMessage ??
          (action === "register"
            ? "Try logging in instead, or use a different email address."
            : "Please review the details and try again."),
      };
    case 422:
      return {
        tone: "error",
        title: "Please check your entries",
        detail: serverMessage ?? "One or more fields didn't meet the requirements.",
      };
    case 429:
      return {
        tone: "error",
        title: "Too many attempts",
        detail: "Please wait a moment before trying again.",
      };
    default:
      if (status >= 500) {
        return {
          tone: "error",
          title: "Something went wrong on our end",
          detail: "Please try again in a moment.",
        };
      }
      return {
        tone: "error",
        title: "We couldn't complete that request",
        detail: serverMessage ?? `Please try again. (HTTP ${status})`,
      };
  }
}
