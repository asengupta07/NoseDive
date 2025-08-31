// Client-only secure storage utilities for encrypting the agent private key
// Uses Web Crypto API (AES-GCM + PBKDF2) with a client-only secret and a server-stored salt

const AGENT_PK_STORAGE_KEY = 'nosedive_agent_pk';
const CLIENT_SECRET_STORAGE_KEY = 'nosedive_kdf_secret';

function getWindow(): Window {
  if (typeof window === 'undefined') {
    throw new Error('secure-storage is client-only');
  }
  return window;
}

export function ensureClientSecret(): string {
  const w = getWindow();
  let secret = w.localStorage.getItem(CLIENT_SECRET_STORAGE_KEY);
  if (!secret) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    secret = btoa(String.fromCharCode(...bytes));
    w.localStorage.setItem(CLIENT_SECRET_STORAGE_KEY, secret);
  }
  return secret;
}

export function generateSaltBase64(byteLength = 16): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return btoa(String.fromCharCode(...bytes));
}

async function importKeyFromSecret(secretBase64: string) {
  const secretBytes = Uint8Array.from(atob(secretBase64), c => c.charCodeAt(0));
  return crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
}

async function deriveAesGcmKey(secretBase64: string, saltBase64: string) {
  const baseKey = await importKeyFromSecret(secretBase64);
  const saltBytes = Uint8Array.from(atob(saltBase64), c => c.charCodeAt(0));
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptPrivateKey(privateKey: string, saltBase64: string) {
  const secret = ensureClientSecret();
  const key = await deriveAesGcmKey(secret, saltBase64);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(privateKey);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  const cipherBytes = new Uint8Array(cipher);
  const cipherBase64 = btoa(String.fromCharCode(...cipherBytes));
  const ivBase64 = btoa(String.fromCharCode(...iv));
  return { cipherBase64, ivBase64 };
}

export async function decryptPrivateKey(cipherBase64: string, ivBase64: string, saltBase64: string) {
  const secret = ensureClientSecret();
  const key = await deriveAesGcmKey(secret, saltBase64);
  const cipherBytes = Uint8Array.from(atob(cipherBase64), c => c.charCodeAt(0));
  const iv = Uint8Array.from(atob(ivBase64), c => c.charCodeAt(0));
  const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBytes);
  return new TextDecoder().decode(plainBuffer);
}

// Cookie helpers (client-side)
function setCookie(name: string, value: string, days = 3650) { // ~10 years
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; Expires=${expires}; Path=/; Secure; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  const cookies = document.cookie ? document.cookie.split('; ') : [];
  for (const cookie of cookies) {
    const [k, v] = cookie.split('=');
    if (k === name) return decodeURIComponent(v || '');
  }
  return null;
}

export async function saveAgentPrivateKeyLocally(privateKey: string, saltBase64: string) {
  const { cipherBase64, ivBase64 } = await encryptPrivateKey(privateKey, saltBase64);
  const payload = JSON.stringify({ cipherBase64, ivBase64 });
  // Persist in cookie to survive app logout flows
  setCookie(AGENT_PK_STORAGE_KEY, payload);
  // Keep a copy in localStorage for backward compatibility
  try { getWindow().localStorage.setItem(AGENT_PK_STORAGE_KEY, payload); } catch {}
}

export async function loadAgentPrivateKeyLocally(saltBase64: string): Promise<string | null> {
  const w = getWindow();
  // Prefer cookie
  let stored = null as string | null;
  try { stored = getCookie(AGENT_PK_STORAGE_KEY); } catch {}
  // Migrate from localStorage if cookie missing
  if (!stored) {
    try {
      const ls = w.localStorage.getItem(AGENT_PK_STORAGE_KEY);
      if (ls) {
        stored = ls;
        setCookie(AGENT_PK_STORAGE_KEY, ls);
      }
    } catch {}
  }
  if (!stored) return null;
  try {
    const { cipherBase64, ivBase64 } = JSON.parse(stored) as { cipherBase64: string; ivBase64: string };
    return await decryptPrivateKey(cipherBase64, ivBase64, saltBase64);
  } catch (e) {
    console.error('Failed to load/decrypt agent private key', e);
    return null;
  }
}


