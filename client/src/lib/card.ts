export function detectCardType(num: string): "visa" | "mastercard" | "amex" | "discover" | "unknown" {
  const n = num.replace(/\s/g, "");
  if (/^4/.test(n)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "mastercard";
  if (/^3[47]/.test(n)) return "amex";
  if (/^(6011|65|64[4-9])/.test(n)) return "discover";
  return "unknown";
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 19);
  const type = detectCardType(digits);
  if (type === "amex") {
    return digits.replace(/(\d{4})(\d{0,6})(\d{0,5})/, (_, a, b, c) => [a, b, c].filter(Boolean).join(" "));
  }
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidLuhn(num: string): boolean {
  const n = num.replace(/\D/g, "");
  if (n.length < 13) return false;
  let sum = 0;
  let alt = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = parseInt(n[i], 10);
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function isValidExpiry(exp: string): boolean {
  const m = exp.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return false;
  const month = parseInt(m[1], 10);
  const year = 2000 + parseInt(m[2], 10);
  if (month < 1 || month > 12) return false;
  const last = new Date(year, month, 0, 23, 59, 59);
  return last >= new Date();
}

export function isValidCvc(cvc: string, type: ReturnType<typeof detectCardType>): boolean {
  const len = type === "amex" ? 4 : 3;
  return new RegExp(`^\\d{${len}}$`).test(cvc);
}

export function maskCardNumber(num: string): string {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 4) return digits;
  return `•••• •••• •••• ${digits.slice(-4)}`;
}
