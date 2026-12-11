interface CloudflareEnv {
  DB: D1Database;
  ACCOUNT_MODE?: "preview" | "production";
  AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}
