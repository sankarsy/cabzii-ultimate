export const USER_KEY = "cabzii_user";
const LEGACY_TOKEN_KEYS = ["cabzii_token", "cabzii_admin_token"];

function clearLegacyTokenStorage() {
  if (typeof window === "undefined") return;
  for (const key of LEGACY_TOKEN_KEYS) localStorage.removeItem(key);
}

/**
 * Allow only digits while typing.
 */
export function sanitizeMobileInput(value) {
  let digits = String(value || "").replace(/\D/g, "");

  if (digits.startsWith("91") && digits.length > 10) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("0") && digits.length > 10) {
    digits = digits.slice(1);
  }

  return digits.slice(0, 10);
}

/**
 * Return valid 10-digit mobile number.
 */
export function normalizeMobileInput(value) {
  const digits = sanitizeMobileInput(value);

  return digits.length === 10 ? digits : "";
}

/**
 * Format display number.
 */
export function formatMobileDisplay(mobileNumber) {
  const m = normalizeMobileInput(mobileNumber);

  if (m.length !== 10) {
    return mobileNumber || "";
  }

  return `+91 ${m.slice(0, 5)} ${m.slice(5)}`;
}

/**
 * OTP validation (6-digit).
 */
export function sanitizeOtpInput(value) {
  return String(value || "")
    .replace(/\D/g, "")
    .slice(0, 6);
}

export function isValidOtp(value) {
  return sanitizeOtpInput(value).length === 6;
}

/**
 * Safe user object.
 */
export function sanitizeUser(raw) {
  if (!raw) return null;

  return {
    id: raw._id || raw.id || "",

    mobileNumber:
      raw.mobileNumber || raw.phone || "",

    role: raw.role || "customer",

    name: raw.name || "",

    driverId: raw.driverId || "",

    createdAt: raw.createdAt || null,
  };
}

/**
 * Get JWT token.
 */
export function getToken() {
  if (typeof window === "undefined") {
    return null;
  }

  clearLegacyTokenStorage();
  return getUser() ? "session" : null;
}

/** 
 * Get logged-in user.
 */
export function getUser() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = localStorage.getItem(USER_KEY);

    return raw
      ? sanitizeUser(JSON.parse(raw))
      : null;
  } catch (error) {
    console.error("Invalid user session");

    clearSession();

    return null;
  }
}

/**
 * Save login session.
 */
export function setSession(_token, user) {
  if (typeof window === "undefined") {
    return;
  }

  clearLegacyTokenStorage();
  const safeUser = sanitizeUser(user);

  localStorage.setItem(
    USER_KEY,
    JSON.stringify(safeUser)
  );

  window.dispatchEvent(
    new Event("cabzii-auth")
  );
}

/**
 * Logout.
 */
export function clearSession() {
  if (typeof window === "undefined") {
    return;
  }

  clearLegacyTokenStorage();

  localStorage.removeItem(USER_KEY);

  window.dispatchEvent(
    new Event("cabzii-auth")
  );
}

/**
 * Check auth state.
 */
export function isLoggedIn() {
  return Boolean(getToken());
}

/**
 * JWT headers.
 */
export function authHeaders(extra = {}) {
  return { ...extra };
}

/**
 * Auto logout on token expiry.
 */
export function isTokenExpired(token) {
  try {
    if (!token) return true;

    const payload = JSON.parse(
      atob(token.split(".")[1])
    );

    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

/**
 * Validate existing session.
 */
export function validateSession() {
  return isLoggedIn();
}

/**
 * @param {string} [next] — return URL after login
 * @param {"customer"|"partner"|"admin"|null} [role] — skip hub when set (e.g. customer OTP for booking)
 */
export function buildLoginHref(next, role = null) {
  const params = new URLSearchParams();
  if (next) params.set("next", next);
  if (role) params.set("role", role);
  const q = params.toString();
  return q ? `/login?${q}` : "/login";
}