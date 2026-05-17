import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET || "anti-tradehub-super-secret-session-key-must-be-long-and-secure";

export interface SessionUser {
  id: string; // Discord User ID
  username: string;
  avatarUrl: string;
  email: string;
  accessToken: string;
}

const encoder = new TextEncoder();

async function getCryptoKey(): Promise<CryptoKey> {
  const keyBuf = encoder.encode(SECRET);
  return await crypto.subtle.importKey(
    "raw",
    keyBuf,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function toBase64(str: string): string {
  return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => {
    return String.fromCharCode(parseInt(p1, 16));
  }));
}

function fromBase64(str: string): string {
  return decodeURIComponent(
    atob(str)
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
}

export async function encryptSession(data: SessionUser): Promise<string> {
  const jsonStr = JSON.stringify(data);
  const payloadBuf = encoder.encode(jsonStr);
  const key = await getCryptoKey();
  const signatureBuf = await crypto.subtle.sign("HMAC", key, payloadBuf);
  
  const payloadBase64 = toBase64(jsonStr);
  const signatureHex = Array.from(new Uint8Array(signatureBuf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

  return payloadBase64 + "." + signatureHex;
}

export async function decryptSession(cookieValue: string): Promise<SessionUser | null> {
  try {
    const parts = cookieValue.split(".");
    if (parts.length !== 2) return null;
    const [payloadBase64, signature] = parts;
    const jsonStr = fromBase64(payloadBase64);

    const payloadBuf = encoder.encode(jsonStr);
    const key = await getCryptoKey();
    const signatureBuf = await crypto.subtle.sign("HMAC", key, payloadBuf);
    const expectedSignature = Array.from(new Uint8Array(signatureBuf))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");

    if (signature !== expectedSignature) {
      return null;
    }
    return JSON.parse(jsonStr) as SessionUser;
  } catch (e) {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("anti_session");
  if (!sessionCookie) return null;
  return await decryptSession(sessionCookie.value);
}

export async function setSession(user: SessionUser) {
  const encrypted = await encryptSession(user);
  const cookieStore = await cookies();
  cookieStore.set("anti_session", encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete("anti_session");
}

export function getDiscordAvatarUrl(userId: string, avatarHash: string | null): string {
  if (!avatarHash) {
    try {
      const lastDigit = Number(userId.slice(-1)) || 0;
      const index = lastDigit % 5;
      return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
    } catch {
      return "https://cdn.discordapp.com/embed/avatars/0.png";
    }
  }
  return `https://cdn.discordapp.com/avatars/${userId}/${avatarHash}.png`;
}
