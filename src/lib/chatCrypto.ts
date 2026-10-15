import crypto from "crypto";

const ALGORITMO = "aes-256-gcm";
const PREFIXO = "v1:";

function resolveKey(): Buffer {
  const raw = (process.env.CHAT_KEY ?? "").trim();
  if (!raw) {
    throw new Error(
      "CHAT_KEY não definida. Gere com: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }
  const key = Buffer.from(raw, "hex");
  if (key.length !== 32) {
    throw new Error("CHAT_KEY inválida: esperado 64 caracteres hexadecimais (32 bytes).");
  }
  return key;
}

let cachedKey: Buffer | null = null;
function key(): Buffer {
  if (!cachedKey) cachedKey = resolveKey();
  return cachedKey;
}

export function cifrar(texto: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITMO, key(), iv);
  const cifrado = Buffer.concat([cipher.update(texto, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIXO + Buffer.concat([iv, tag, cifrado]).toString("base64");
}

export function decifrar(pacote: string): string {
  if (!pacote.startsWith(PREFIXO)) throw new Error("Formato de mensagem desconhecido.");
  const bruto = Buffer.from(pacote.slice(PREFIXO.length), "base64");
  const iv = bruto.subarray(0, 12);
  const tag = bruto.subarray(12, 28);
  const cifrado = bruto.subarray(28);
  const decipher = crypto.createDecipheriv(ALGORITMO, key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(cifrado), decipher.final()]).toString("utf8");
}
