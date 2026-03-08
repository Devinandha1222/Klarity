import nacl from 'tweetnacl';
import * as util from 'tweetnacl-util';

export interface EncryptedData {
  ciphertext: string;
  nonce: string;
}

/**
 * Encrypts data using XSalsa20-Poly1305 authenticated encryption
 * @param data - Plain text data to encrypt
 * @param key - 32-byte encryption key
 * @returns Encrypted data with nonce
 */
export function encrypt(data: string, key: Uint8Array): EncryptedData {
  if (key.length !== nacl.secretbox.keyLength) {
    throw new Error(`Key must be ${nacl.secretbox.keyLength} bytes`);
  }

  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const messageUint8 = util.decodeUTF8(data);
  const ciphertext = nacl.secretbox(messageUint8, nonce, key);

  return {
    ciphertext: util.encodeBase64(ciphertext),
    nonce: util.encodeBase64(nonce),
  };
}

/**
 * Decrypts data encrypted with encrypt()
 * @param encryptedData - Encrypted data with nonce
 * @param key - 32-byte encryption key
 * @returns Decrypted plain text
 */
export function decrypt(encryptedData: EncryptedData, key: Uint8Array): string {
  if (key.length !== nacl.secretbox.keyLength) {
    throw new Error(`Key must be ${nacl.secretbox.keyLength} bytes`);
  }

  const ciphertext = util.decodeBase64(encryptedData.ciphertext);
  const nonce = util.decodeBase64(encryptedData.nonce);
  
  const decrypted = nacl.secretbox.open(ciphertext, nonce, key);
  
  if (!decrypted) {
    throw new Error('Decryption failed - invalid key or corrupted data');
  }

  return util.encodeUTF8(decrypted);
}

/**
 * Generates a random encryption key
 * @returns 32-byte encryption key
 */
export function generateKey(): Uint8Array {
  return nacl.randomBytes(nacl.secretbox.keyLength);
}

/**
 * Encrypts data for client-side zero-knowledge architecture
 * @param data - Data to encrypt
 * @param userPassword - User's password (not stored on server)
 * @param salt - Salt for key derivation
 * @returns Encrypted data
 */
export async function clientSideEncrypt(
  data: string,
  userPassword: string,
  salt: string
): Promise<EncryptedData> {
  const { deriveKey } = await import('./key-derivation');
  const key = await deriveKey(userPassword, salt);
  return encrypt(data, key);
}

/**
 * Decrypts data encrypted with clientSideEncrypt()
 * @param encryptedData - Encrypted data
 * @param userPassword - User's password
 * @param salt - Salt used for key derivation
 * @returns Decrypted data
 */
export async function clientSideDecrypt(
  encryptedData: EncryptedData,
  userPassword: string,
  salt: string
): Promise<string> {
  const { deriveKey } = await import('./key-derivation');
  const key = await deriveKey(userPassword, salt);
  return decrypt(encryptedData, key);
}
