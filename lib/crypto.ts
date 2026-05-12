const ALGORITHM = 'AES-GCM';
const IV_LENGTH = 12;

async function deriveKey(): Promise<CryptoKey> {
  let keyStr: string | null = null;
  if (typeof window !== 'undefined') {
    keyStr = sessionStorage.getItem('encryption_key');
  }
  if (!keyStr) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    keyStr = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('encryption_key', keyStr);
    }
  }
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(keyStr));
  return crypto.subtle.importKey('raw', hash, { name: ALGORITHM }, false, ['encrypt', 'decrypt']);
}

export async function encrypt(data: string): Promise<string> {
  const key = await deriveKey();
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoded = new TextEncoder().encode(data);
  const encrypted = await crypto.subtle.encrypt({ name: ALGORITHM, iv }, key, encoded);
  const combined = new Uint8Array(IV_LENGTH + encrypted.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), IV_LENGTH);
  return btoa(Array.from(combined, b => String.fromCharCode(b)).join(''));
}

export async function decrypt(data: string): Promise<string> {
  const key = await deriveKey();
  const raw = atob(data);
  const combined = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) combined[i] = raw.charCodeAt(i);
  const iv = combined.slice(0, IV_LENGTH);
  const encrypted = combined.slice(IV_LENGTH);
  const decrypted = await crypto.subtle.decrypt({ name: ALGORITHM, iv }, key, encrypted);
  return new TextDecoder().decode(decrypted);
}
