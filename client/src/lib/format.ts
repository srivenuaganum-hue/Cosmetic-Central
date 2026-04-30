export function formatPrice(value: string | number): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  return `$${n.toFixed(2)}`;
}

export function calcDiscountedPrice(basePrice: string | number, discountPercentage: number): number {
  const base = typeof basePrice === "string" ? parseFloat(basePrice) : basePrice;
  return base * (1 - discountPercentage / 100);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
