export const PRODUCT_IMAGE_MAX_EDGE = 1440;
export const PRODUCT_IMAGE_MAX_BYTES = 600 * 1024;

export function productImageUrl(value: string) {
  const prefix = "product-images/";
  if (!value.startsWith(prefix)) return value;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")}/storage/v1/object/public/${value}`;
}
