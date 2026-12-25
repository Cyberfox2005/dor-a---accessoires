import { type ChangeEvent, type FormEvent, useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { formatDZD } from '../../../shared/pricing';
import type { Category, Product } from '../../../shared/types';
import { api } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { LuxuryImage } from '../LuxuryImage';

interface AdminProductsTabProps {
  token: string;
  products: Product[];
  categories: Category[];
  onProductsUpdated: () => Promise<void>;
}

interface ProductFormState {
  id: number | null;
  name: string;
  name_ar: string;
  category_id: number;
  price: string;
  stock: string;
  description: string;
  description_ar: string;
  colors: string;
  sizes: string;
  materials: string;
  images: string[];
  is_active: boolean;
  is_featured: boolean;
}

function emptyForm(categories: Category[]): ProductFormState {
  return {
    id: null,
    name: '',
    name_ar: '',
    category_id: categories[0]?.id ?? 1,
    price: '3500',
    stock: '10',
    description: '',
    description_ar: '',
    colors: 'Or Champagne',
    sizes: 'Standard',
    materials: 'Acier Inoxydable Doré 18K',
    images: [],
    is_active: true,
    is_featured: false,
  };
}

export function AdminProductsTab({
  token,
  products,
  categories,
  onProductsUpdated,
}: AdminProductsTabProps) {
  const { locale, t } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(() => emptyForm(categories));
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setForm(emptyForm(categories));
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      name_ar: p.name_ar ?? '',
      category_id: p.category_id,
      price: String(p.price),
      stock: String(p.stock),
      description: p.description,
      description_ar: p.description_ar ?? '',
      colors: (p.variants_json.colors ?? []).join(', '),
      sizes: (p.variants_json.sizes ?? []).join(', '),
      materials: (p.variants_json.materials ?? []).join(', '),
      images: p.images.map((i) => i.image_path),
      is_active: p.is_active,
      is_featured: Boolean(p.is_featured),
    });
    setError(null);
    setFormOpen(true);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await api.uploadProductImage(token, dataUrl);
      setForm((prev) => ({ ...prev, images: [...prev.images, res.path] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, trimmed] }));
    setNewImageUrl('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const splitCsv = (s: string) =>
      s
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      name_ar: form.name_ar.trim(),
      category_id: Number(form.category_id),
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
      description_ar: form.description_ar.trim(),
      variants_json: {
        colors: splitCsv(form.colors),
        sizes: splitCsv(form.sizes),
        materials: splitCsv(form.materials),
      },
      images: form.images,
      is_active: form.is_active,
      is_featured: form.is_featured,
    };

    try {
      if (form.id) {
        await api.updateProduct(token, form.id, payload);
      } else {
        await api.createProduct(token, payload);
      }
      setFormOpen(false);
      await onProductsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: Product) => {
    setError(null);
    try {
      await api.updateProduct(token, p.id, { is_active: !p.is_active });
      await onProductsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle product status.');
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This action cannot be undone.`)) return;
    setError(null);
    try {
      await api.deleteProduct(token, p.id);
      await onProductsUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const catMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      {error && !formOpen && (
        <div
          role="alert"
          className="border border-[#5B1A26] bg-[#5B1A26]/5 px-4 py-2.5 text-xs text-[#5B1A26] dark:text-[#F4B6C2]"
        >
          {error}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-[#6E6053] dark:text-[#B5A592] tabular-nums">
          {products.length} products
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] px-4 py-2 text-xs font-semibold hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.addProduct}</span>
        </button>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]">
        <table className="w-full text-start text-sm border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-[#E5D8C3] dark:border-[#2F282A] text-xs text-[#6E6053] dark:text-[#B5A592]">
              <th className="py-3.5 px-4 text-start font-semibold">Product</th>
              <th className="py-3.5 px-4 text-start font-semibold">Category</th>
              <th className="py-3.5 px-4 text-end font-semibold">Price</th>
              <th className="py-3.5 px-4 text-end font-semibold">Stock</th>
              <th className="py-3.5 px-4 text-start font-semibold">Visibility</th>
              <th className="py-3.5 px-4 text-end font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0E8DA] dark:divide-[#2A2324]">
            {products.map((p) => {
              const cat = catMap.get(p.category_id);
              const img = p.images.find((i) => i.is_primary) ?? p.images[0];
              return (
                <tr key={p.id} className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#231D1F]/60">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-14 shrink-0 overflow-hidden bg-[#F3EDE2] dark:bg-[#231D1F] border border-[#E5D8C3] dark:border-[#2F282A]">
                        <LuxuryImage src={img?.image_path ?? ''} alt={p.name} className="h-full w-full" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate max-w-[220px]">{p.name}</p>
                        {p.is_featured && (
                          <p className="text-[11px] text-[#C8A252]">Featured</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#6E6053] dark:text-[#B5A592]">
                    {cat ? cat.name_en : '—'}
                  </td>
                  <td className="py-3 px-4 text-end tabular-nums font-semibold whitespace-nowrap">
                    {formatDZD(p.price, locale)}
                  </td>
                  <td
                    className={`py-3 px-4 text-end tabular-nums font-semibold ${
                      p.stock <= 5 ? 'text-[#5B1A26] dark:text-[#E898A6]' : ''
                    }`}
                  >
                    {p.stock}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => void toggleActive(p)}
                      className={`text-xs font-semibold border px-2.5 py-1 transition-colors cursor-pointer ${
                        p.is_active
                          ? 'border-[#4D5D4E] text-[#4D5D4E] dark:text-[#A5C2A7]'
                          : 'border-[#5B1A26] text-[#5B1A26] dark:text-[#E898A6]'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-end whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center text-[#5B4F43] dark:text-[#CFC4B2] hover:text-[#C8A252] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p)}
                      aria-label={`Delete ${p.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center text-[#8A7A68] hover:text-[#5B1A26] dark:hover:text-[#E898A6] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? t.editProduct : t.addProduct}
        >
          <div
            className="fixed inset-0 bg-[#121011]/65"
            onClick={() => setFormOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] p-6 sm:p-8 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5D8C3] dark:border-[#2F282A]">
              <h3 className="text-lg font-semibold">
                {form.id ? t.editProduct : t.addProduct}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
                className="h-8 w-8 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#5B1A26] bg-[#5B1A26]/5 px-3.5 py-2 text-xs text-[#5B1A26] dark:text-[#F4B6C2]"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="p-name" className="block text-xs font-semibold mb-1">
                  Name (FR/EN) *
                </label>
                <input
                  id="p-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                />
              </div>
              <div>
                <label htmlFor="p-name-ar" className="block text-xs font-semibold mb-1">
                  Name (AR)
                </label>
                <input
                  id="p-name-ar"
                  value={form.name_ar}
                  onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
                  dir="rtl"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="p-cat" className="block text-xs font-semibold mb-1">
                  Category
                </label>
                <select
                  id="p-cat"
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="p-price" className="block text-xs font-semibold mb-1">
                  Price (DZD) *
                </label>
                <input
                  id="p-price"
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="p-stock" className="block text-xs font-semibold mb-1">
                  Stock *
                </label>
                <input
                  id="p-stock"
                  type="number"
                  min={0}
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="p-desc" className="block text-xs font-semibold mb-1">
                Description
              </label>
              <textarea
                id="p-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="p-colors" className="block text-xs font-semibold mb-1">
                  Colors (CSV)
                </label>
                <input
                  id="p-colors"
                  value={form.colors}
                  onChange={(e) => setForm({ ...form, colors: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                />
              </div>
              <div>
                <label htmlFor="p-sizes" className="block text-xs font-semibold mb-1">
                  Sizes (CSV)
                </label>
                <input
                  id="p-sizes"
                  value={form.sizes}
                  onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                />
              </div>
              <div>
                <label htmlFor="p-materials" className="block text-xs font-semibold mb-1">
                  Materials (CSV)
                </label>
                <input
                  id="p-materials"
                  value={form.materials}
                  onChange={(e) => setForm({ ...form, materials: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                />
              </div>
            </div>

            {/* Image Upload & Gallery */}
            <div className="space-y-2 pt-2 border-t border-[#E5D8C3] dark:border-[#2F282A]">
              <p className="text-xs font-semibold">Images</p>
              <div className="flex flex-wrap gap-2">
                {form.images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="relative h-16 w-20 overflow-hidden border border-[#E5D8C3] dark:border-[#2F282A]"
                  >
                    <LuxuryImage src={img} alt={`Preview ${idx + 1}`} className="h-full w-full" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove image"
                      className="absolute top-0.5 end-0.5 bg-[#121011]/80 text-white p-0.5 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <label className="inline-flex items-center justify-center gap-2 border border-[#E5D8C3] dark:border-[#2F282A] bg-white dark:bg-[#1C1819] px-3.5 py-2 text-xs font-medium cursor-pointer hover:border-[#C8A252]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uploading ? 'Uploading…' : 'Upload PNG/JPG/WebP'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleFileUpload(e)}
                    className="sr-only"
                  />
                </label>
                <div className="flex flex-1 gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL"
                    className="flex-1 px-3 py-2 text-xs bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                  />
                  <button
                    type="button"
                    onClick={addImageUrl}
                    className="px-3 py-2 text-xs font-medium border border-[#E5D8C3] dark:border-[#2F282A] hover:border-[#C8A252] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="accent-[#C8A252]"
                />
                Active (visible in storefront)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="accent-[#C8A252]"
                />
                Featured on homepage
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#E5D8C3] dark:border-[#2F282A]">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 text-xs font-medium border border-[#E5D8C3] dark:border-[#2F282A] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-xs font-semibold bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] disabled:opacity-50 cursor-pointer"
              >
                {saving ? '…' : t.saveChanges}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
