// Source ID used by the account API for CSFloat-only tracking.
export const CSFLOAT_SOURCE = 3

export function isCSFloatUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const { origin } = new URL(value)
    return origin === 'https://csfloat.com' || origin === 'https://www.csfloat.com'
  } catch {
    return false
  }
}
