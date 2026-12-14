import { saveProduct } from "@/app/actions/admin";

type Category = { id: string; name: string };
type Product = {
  id: string;
  name: string;
  description: string;
  category_id: string;
  original_price: number;
  selling_price: number;
  stock_quantity: number;
  is_featured: boolean;
  is_active: boolean;
  images: string[];
};

export function AdminProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  return (
    <form action={saveProduct} className="mt-7 grid gap-5 border border-line bg-white p-6 sm:p-8">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-xs font-bold uppercase tracking-[0.12em]">Product name *</label>
          <input id="name" name="name" required defaultValue={product?.name ?? ""} className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <div>
          <label htmlFor="categoryId" className="text-xs font-bold uppercase tracking-[0.12em]">Category *</label>
          <select id="categoryId" name="categoryId" required defaultValue={product?.category_id ?? ""} className="mt-2 h-12 w-full border border-line bg-white px-4">
            <option value="">Select category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="description" className="text-xs font-bold uppercase tracking-[0.12em]">Description</label>
        <textarea id="description" name="description" rows={5} defaultValue={product?.description ?? ""} className="mt-2 w-full border border-line px-4 py-3" />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="originalPrice" className="text-xs font-bold uppercase tracking-[0.12em]">Original price (₦)</label>
          <input id="originalPrice" name="originalPrice" type="number" min="0" step="1" defaultValue={product ? product.original_price / 100 : 0} className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <div>
          <label htmlFor="sellingPrice" className="text-xs font-bold uppercase tracking-[0.12em]">Selling price (₦) *</label>
          <input id="sellingPrice" name="sellingPrice" type="number" min="0" step="1" required defaultValue={product ? product.selling_price / 100 : 0} className="mt-2 h-12 w-full border border-line px-4" />
        </div>
        <div>
          <label htmlFor="stockQuantity" className="text-xs font-bold uppercase tracking-[0.12em]">Stock quantity *</label>
          <input id="stockQuantity" name="stockQuantity" type="number" min="0" required defaultValue={product?.stock_quantity ?? 0} className="mt-2 h-12 w-full border border-line px-4" />
        </div>
      </div>
      <div>
        <label htmlFor="images" className="text-xs font-bold uppercase tracking-[0.12em]">Product image URLs</label>
        <textarea id="images" name="images" rows={4} placeholder={"https://...\nhttps://..."} defaultValue={product?.images.join("\n") ?? ""} className="mt-2 w-full border border-line px-4 py-3" />
        <p className="mt-2 text-xs text-muted">Enter one image URL per line. Supabase Storage public URLs are supported.</p>
      </div>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm"><input name="isFeatured" type="checkbox" defaultChecked={product?.is_featured ?? false} /> Featured product</label>
        <label className="flex items-center gap-2 text-sm"><input name="isActive" type="checkbox" defaultChecked={product?.is_active ?? true} /> Active and visible</label>
      </div>
      <button type="submit" className="gold-button w-full sm:w-auto">{product ? "Update product" : "Create product"}</button>
    </form>
  );
}
