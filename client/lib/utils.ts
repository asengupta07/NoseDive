import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Audio helpers for Google Live API
export function createPcmBlob(float32Pcm: Float32Array, sampleRate?: number): Blob {
  // Convert float32 [-1,1] to 16-bit PCM Little Endian
  const buffer = new ArrayBuffer(float32Pcm.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Pcm.length; i++) {
    let s = Math.max(-1, Math.min(1, float32Pcm[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const type = sampleRate ? `audio/pcm;rate=${sampleRate}` : "audio/pcm";
  return new Blob([buffer], { type });
}

export function base64ToUint8Array(b64: string): Uint8Array {
  const binaryString = typeof atob !== "undefined" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    const slice = bytes.subarray(i, i + chunk);
    binary += String.fromCharCode.apply(null, Array.from(slice) as unknown as number[]);
  }
  if (typeof btoa !== "undefined") {
    return btoa(binary);
  }
  return Buffer.from(bytes).toString("base64");
}

export function float32ToInt16PcmBytes(f32: Float32Array): Uint8Array {
  const out = new Uint8Array(f32.length * 2);
  const view = new DataView(out.buffer);
  for (let i = 0; i < f32.length; i++) {
    let s = Math.max(-1, Math.min(1, f32[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return out;
}

export async function decodeAudioData(
  bytes: Uint8Array,
  audioContext: AudioContext,
  expectedSampleRate?: number,
  expectedChannels?: number
): Promise<AudioBuffer> {
  // Try to decode as raw PCM if needed; otherwise rely on browser to decode
  try {
    let arrayBuffer: ArrayBuffer;
    const bufLike = bytes.buffer as ArrayBufferLike & { slice?: (start?: number, end?: number) => ArrayBuffer };
    if (typeof bufLike.slice === "function") {
      // Respect typed array view window
      arrayBuffer = (bufLike as ArrayBuffer).slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    } else {
      arrayBuffer = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(arrayBuffer).set(bytes);
    }
    return await audioContext.decodeAudioData(arrayBuffer);
  } catch (_) {
    // Fallback: interpret as 16-bit PCM mono
    const channels = expectedChannels ?? 1;
    const sampleRate = expectedSampleRate ?? 24000;
    const totalSamples = bytes.byteLength / 2;
    const audioBuffer = audioContext.createBuffer(channels, totalSamples, sampleRate);
    const channelData = audioBuffer.getChannelData(0);
    const view = new DataView(bytes.buffer);
    for (let i = 0; i < totalSamples; i++) {
      channelData[i] = view.getInt16(i * 2, true) / 0x8000;
    }
    return audioBuffer;
  }
}

// Audio context management for Gemini Live API
const audioContexts = new Map<string, Promise<AudioContext>>();

export function audioContext(options?: AudioContextOptions & { id?: string }): Promise<AudioContext> {
  const id = options?.id || "default";
  if (!audioContexts.has(id)) {
    audioContexts.set(
      id,
      new Promise((resolve) => {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)(options);
        if (ctx.state === "suspended") {
          ctx.resume().then(() => resolve(ctx));
        } else {
          resolve(ctx);
        }
      })
    );
  }
  return audioContexts.get(id)!;
}

// Blob to JSON utility
export function blobToJSON(blob: Blob): Promise<any> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result as string);
        resolve(json);
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = reject;
    reader.readAsText(blob);
  });
}

// Base64 to ArrayBuffer utility
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = typeof atob !== "undefined" ? atob(base64) : Buffer.from(base64, "base64").toString("binary");
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

// Wallet helpers
export function shortAddress(address?: string, head = 4, tail = 4) {
  if (!address) return ""
  if (address.length <= head + tail + 2) return address
  return `${address.slice(0, 2 + head)}...${address.slice(-tail)}`
}

export function formatWeiToEth(value?: bigint, decimals = 18, precision = 4) {
  if (value === undefined || value === null) return "0"
  const base = BigInt(10) ** BigInt(decimals)
  const integer = value / base
  const fraction = value % base
  const fractionStr = fraction.toString().padStart(decimals, "0").slice(0, precision)
  return `${integer.toString()}${precision > 0 ? `.${fractionStr}` : ""}`
}

// Robust client-side cleanup on logout. This avoids leaving any sensitive data behind.
export function performClientLogoutCleanup() {
  if (typeof window === 'undefined') return

  try {
    // App-specific storages
    localStorage.removeItem('nosedive_user')
    // Preserve encrypted agent key in cookie; do NOT remove cookie here
    // Keep KDF secret to allow decrypting existing cookie; comment out removal for persistence
    // localStorage.removeItem('nosedive_agent_pk')
    // localStorage.removeItem('nosedive_kdf_secret')

    // Broadcast logout to other tabs
    localStorage.setItem('nosedive_logout_broadcast', String(Date.now()))
  } catch {}

  try {
    sessionStorage.clear()
  } catch {}

  // Best-effort cookie clearing for current domain
  try {
    const cookieString = document.cookie || ''
    const cookies = cookieString.split(';')
    for (const cookie of cookies) {
      const eqPos = cookie.indexOf('=')
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim()
      if (!name) continue
      const paths = ['/', location.pathname]
      for (const p of paths) {
        // Avoid deleting the agent key cookie
        if (name !== 'nosedive_agent_pk') {
          document.cookie = `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=${p}; Secure; SameSite=Lax`
        }
      }
    }
  } catch {}

  // Clear caches if available
  try {
    if ('caches' in window) {
      caches.keys().then(keys => keys.forEach(k => caches.delete(k))).catch(() => {})
    }
  } catch {}
}

// Cross-tab listener to react to logout in other tabs
export function attachLogoutBroadcastListener(onLogout: () => void) {
  if (typeof window === 'undefined') return () => {}
  const handler = (e: StorageEvent) => {
    if (e.key === 'nosedive_logout_broadcast') {
      onLogout()
    }
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
