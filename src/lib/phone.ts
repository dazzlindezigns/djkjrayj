export const BUSINESS_PHONE = '+17372928935';
export const BUSINESS_PHONE_DISPLAY = '(737) 292-8935';
export const BUSINESS_PHONE_VANITY = '737-29-ATXDJ';

export function last10(n: string) {
  return n.replace(/\D/g, '').slice(-10);
}

export function toE164(n: string) {
  const d = n.replace(/\D/g, '');
  return d.length === 10 ? `+1${d}` : `+${d}`;
}

export function formatPhone(n: string) {
  const d = last10(n);
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : n;
}
