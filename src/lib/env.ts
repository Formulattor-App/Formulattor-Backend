import dotenv from "dotenv";

dotenv.config();

function list(value: string | undefined, fallback: string): string[] {
  return (value ?? fallback)
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "file:./dev.db",
  jwtSecret: process.env.JWT_SECRET ?? "",
  // SECRET_COOKIE_JWT era o nome antigo; mantido como fallback de compatibilidade.
  legacyCookieSecret: process.env.SECRET_COOKIE_JWT ?? "",
  port: Number(process.env.PORT ?? 5000),
  host: process.env.HOST ?? "127.0.0.1",
  corsOrigins: list(process.env.CORS_ORIGIN, "http://localhost:3000"),
  enableWs: (process.env.ENABLE_WS ?? "false").toLowerCase() === "true",
  chatKeyConfigured: (process.env.CHAT_KEY ?? "").trim().length > 0,
};

export function resolveJwtSecret(): string {
  const secret = env.jwtSecret || env.legacyCookieSecret;
  if (!secret) {
    throw new Error(
      "JWT_SECRET não definido. Copie .env.example para .env e preencha JWT_SECRET."
    );
  }
  return secret;
}
