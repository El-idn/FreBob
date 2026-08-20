import type { Product } from '@/src/types';

/** Same fuzzy match used when approving sales against inventory. */
export function findLocalProductMatch(
  products: Product[],
  productName: string,
  variant?: string,
): Product | null {
  const lower = productName.trim().toLowerCase();
  if (!lower) return null;
  return (
    products.find((p) => {
      const nameMatch =
        p.name.toLowerCase() === lower ||
        lower.includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().includes(lower);
      const variantMatch = !variant || !p.variant || p.variant === variant;
      return nameMatch && variantMatch;
    }) ?? null
  );
}
