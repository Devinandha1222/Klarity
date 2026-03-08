import { encrypt, decrypt, EncryptedData } from './encryption';

export interface KeyRotationMetadata {
  keyVersion: number;
  rotatedAt: Date;
  previousKeyVersion?: number;
}

/**
 * Re-encrypts data with a new key (key rotation)
 * @param encryptedData - Data encrypted with old key
 * @param oldKey - Old encryption key
 * @param newKey - New encryption key
 * @returns Data encrypted with new key
 */
export function rotateKey(
  encryptedData: EncryptedData,
  oldKey: Uint8Array,
  newKey: Uint8Array
): EncryptedData {
  // Decrypt with old key
  const plaintext = decrypt(encryptedData, oldKey);
  
  // Re-encrypt with new key
  return encrypt(plaintext, newKey);
}

/**
 * Batch re-encrypts multiple data items with a new key
 * @param items - Array of encrypted data items
 * @param oldKey - Old encryption key
 * @param newKey - New encryption key
 * @returns Array of data encrypted with new key
 */
export function batchRotateKeys(
  items: EncryptedData[],
  oldKey: Uint8Array,
  newKey: Uint8Array
): EncryptedData[] {
  return items.map(item => rotateKey(item, oldKey, newKey));
}

/**
 * Creates key rotation metadata
 * @param keyVersion - New key version number
 * @param previousKeyVersion - Previous key version (optional)
 * @returns Key rotation metadata
 */
export function createKeyRotationMetadata(
  keyVersion: number,
  previousKeyVersion?: number
): KeyRotationMetadata {
  return {
    keyVersion,
    rotatedAt: new Date(),
    previousKeyVersion,
  };
}
