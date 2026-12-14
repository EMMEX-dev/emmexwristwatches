export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  unitPrice: number;
  originalPrice: number;
  stockQuantity: number;
  quantity: number;
};
