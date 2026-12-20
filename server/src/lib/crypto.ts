import crypto from 'node:crypto';
import { env } from '../config/env.js';

export function randomToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function encryptionKey(): Buffer {
  const material = env.INTEGRATION_ENCRYPTION_KEY || env.JWT_SECRET;
  return crypto.createHash('sha256').update(material).digest();
}

/** AES-256-GCM encrypt a JSON-serialisable value. Format: v1:<iv>:<tag>:<cipher> (base64url). */
export function encryptJson(value: unknown): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const plaintext = Buffer.from(JSON.stringify(value), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return ['v1', iv.toString('base64url'), tag.toString('base64url'), encrypted.toString('base64url')].join(':');
}

export function decryptJson<T>(payload: string | null): T | null {
  if (!payload) return null;
  try {
    const [version, ivPart, tagPart, dataPart] = payload.split(':');
    if (version !== 'v1' || !ivPart || !tagPart || !dataPart) return null;
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      encryptionKey(),
      Buffer.from(ivPart, 'base64url'),
    );
    decipher.setAuthTag(Buffer.from(tagPart, 'base64url'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataPart, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
    return JSON.parse(decrypted) as T;
  } catch {
    return null;
  }
}

export function hmacSha256(secret: string, payload: string | Buffer): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyHmacSignature(secret: string, payload: string | Buffer, signature: string): boolean {
  if (!secret || !signature) return false;
  const expected = hmacSha256(secret, payload);
  const provided = signature.replace(/^sha256=/, '').trim().toLowerCase();
  return safeEqual(expected, provided);
}

/** Normalise a phone number to digits (keep leading + optional). */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith('+') ? '+' : '';
  return plus + trimmed.replace(/[^\d]/g, '');
}

export function digitsOnly(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}
