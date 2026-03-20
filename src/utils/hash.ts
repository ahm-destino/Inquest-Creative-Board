export async function sha256(text: string) {
  const encoder = new TextEncoder();
  const data    = encoder.encode(text);
  const hashBuf = await window.crypto.subtle.digest('SHA-256', data);
  const hashArr = Array.from(new Uint8Array(hashBuf));
  return hashArr.map(b => b.toString(16).padStart(2, '0')).join('');
}
