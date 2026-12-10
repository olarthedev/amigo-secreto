import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { getParticipantByToken } from "./db";
import type { ParticipantRow } from "./types";

const PARTICIPANT_COOKIE = "mas_token";
const PARTICIPANT_MAX_AGE = 60 * 60 * 24 * 60; // 60 días

export function setParticipantCookie(accessToken: string) {
  cookies().set(PARTICIPANT_COOKIE, accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: PARTICIPANT_MAX_AGE,
    path: "/",
  });
}

export function getParticipantToken(): string | null {
  return cookies().get(PARTICIPANT_COOKIE)?.value ?? null;
}

export async function getCurrentParticipant(): Promise<ParticipantRow | null> {
  const token = getParticipantToken();
  if (!token) return null;
  return getParticipantByToken(token);
}

const ADMIN_COOKIE = "mas_admin";
const ADMIN_MAX_AGE = 60 * 60 * 12; // 12 horas

function sign(value: string) {
  const secret = process.env.ADMIN_SESSION_SECRET!;
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function setAdminCookie() {
  const value = String(Date.now());
  const signature = sign(value);
  cookies().set(ADMIN_COOKIE, `${value}.${signature}`, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: ADMIN_MAX_AGE,
    path: "/",
  });
}

export function clearAdminCookie() {
  cookies().delete(ADMIN_COOKIE);
}

export function isAdminAuthed(): boolean {
  const raw = cookies().get(ADMIN_COOKIE)?.value;
  if (!raw) return false;
  const [issuedAt, signature] = raw.split(".");
  if (!issuedAt || !signature) return false;

  const expected = sign(issuedAt);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;

  const age = Date.now() - Number(issuedAt);
  return age >= 0 && age <= ADMIN_MAX_AGE * 1000;
}
