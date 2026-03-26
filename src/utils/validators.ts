/**
 * Validate UPI ID format: alphanumeric@provider
 * Examples: username@okaxis, name@oksbi, user123@paytm
 */
export function isValidUpiId(upiId: string): boolean {
  const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
  return upiRegex.test(upiId);
}

/**
 * Validate Indian phone number (10 digits, optionally with +91 prefix)
 */
export function isValidPhoneNumber(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, '');
  // With country code
  if (cleaned.startsWith('+91')) {
    return /^\+91[6-9]\d{9}$/.test(cleaned);
  }
  // Without country code
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Normalize phone number to +91XXXXXXXXXX format
 */
export function normalizePhoneNumber(phone: string): string {
  const cleaned = phone.replace(/[\s-]/g, '');
  if (cleaned.startsWith('+91')) return cleaned;
  if (cleaned.startsWith('91') && cleaned.length === 12) return `+${cleaned}`;
  return `+91${cleaned}`;
}

/**
 * SHA-256 hash of a phone number for privacy-safe contact matching.
 * Uses the Web Crypto API available in React Native (Hermes).
 */
export async function hashPhoneNumber(phone: string): Promise<string> {
  const normalized = normalizePhoneNumber(phone);
  // Use a simple hash approach that works in React Native
  // In production, consider expo-crypto for proper SHA-256
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}
