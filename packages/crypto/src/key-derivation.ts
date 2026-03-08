import argon2 from 'argon2';
import crypto from 'crypto';

/**
 * Derives a 32-byte encryption key from a password using Argon2id
 * @param password - User password
 * @param salt - Salt for key derivation (should be unique per user)
 * @returns 32-byte derived key
 */
export async function deriveKey(password: string, salt: string): Promise<Uint8Array> {
  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4,
    hashLength: 32,
    salt: Buffer.from(salt, 'utf8'),
    raw: true,
  });

  return new Uint8Array(hash);
}

/**
 * Generates a random salt for key derivation
 * @returns Base64-encoded salt
 */
export function generateSalt(): string {
  return crypto.randomBytes(16).toString('base64');
}

/**
 * Verifies that a password matches a derived key
 * @param password - Password to verify
 * @param salt - Salt used for key derivation
 * @param expectedKey - Expected derived key
 * @returns True if password is correct
 */
export async function verifyPassword(
  password: string,
  salt: string,
  expectedKey: Uint8Array
): Promise<boolean> {
  const derivedKey = await deriveKey(password, salt);
  
  if (derivedKey.length !== expectedKey.length) {
    return false;
  }

  // Constant-time comparison
  let result = 0;
  for (let i = 0; i < derivedKey.length; i++) {
    result |= derivedKey[i] ^ expectedKey[i];
  }

  return result === 0;
}
