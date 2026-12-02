export function formatINR(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}

export function calculateShipping(subtotal: number): number {
  if (subtotal === 0 || subtotal >= 2999) return 0;
  return 199;
}
