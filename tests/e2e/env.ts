/**
 * Deterministic credentials used only by the Playwright test server.
 * The config injects these into the server process; they are never read
 * from the developer's .env file.
 */
export const E2E_ADMIN_PASSWORD = "e2e-admin-password";
export const E2E_ADMIN_SESSION_SECRET =
  "e2e-admin-session-secret-0123456789abcdef0123456789abcdef";
export const E2E_CONTACT_EMAIL = "e2e-contact@example.com";
