// Unambiguous characters (no 0/O, 1/I/L) for demo codes.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function randomCode(length: number, rng: () => number = Math.random): string {
  let out = '';
  for (let i = 0; i < length; i++) out += ALPHABET[Math.floor(rng() * ALPHABET.length)];
  return out;
}

/** Generates a code with a prefix that is not already in `existing`. */
export function uniqueCode(prefix: string, length: number, existing: Iterable<string>, rng?: () => number): string {
  const taken = new Set(existing);
  for (let attempt = 0; attempt < 1000; attempt++) {
    const code = `${prefix}-${randomCode(length, rng)}`;
    if (!taken.has(code)) return code;
  }
  // Practically unreachable; fall back to a longer code.
  return `${prefix}-${randomCode(length + 3, rng)}`;
}
