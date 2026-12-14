export type Category = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  category_id: string;
  original_price: number;
  selling_price: number;
  stock_quantity: number;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  category?: Category | null;
};

