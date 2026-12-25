import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LOW_STOCK_THRESHOLD, formatDZD } from '../../shared/pricing';
import type { Product } from '../../shared/types';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { locale, dir, t, categories, addToCart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const res = await api.getProductBySlug(slug);
        if (!active) return;
        setProduct(res.data);
        setRelated(res.related);
        setActiveImageIdx(0);
        setQuantity(1);
        setSelectedColor(res.data.variants_json.colors?.[0] ?? '');
        setSelectedSize(res.data.variants_json.sizes?.[0] ?? '');
        setSelectedMaterial(res.data.variants_json.materials?.[0] ?? '');
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Product not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-14">
        <div className="h-[460px] bg-white/70 dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] animate-pulse" />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-24 text-center">
        <p className="text-base text-[#5B1A26] dark:text-[#E898A6]">{error || 'Product not found.'}</p>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] px-6 py-2.5 text-xs font-semibold"
        >
          {t.backToShop}
        </Link>
      </main>
    );
  }

  const displayName = locale === 'ar' && product.name_ar ? product.name_ar : product.name;
  const displayDesc =
    locale === 'ar' && product.description_ar ? product.description_ar : product.description;
  const category = categories.find((c) => c.id === product.category_id);
  const categoryName = category
    ? locale === 'ar'
      ? category.name_ar
      : locale === 'en'
        ? category.name_en
        : category.name_fr
    : '';
  const activeImg = product.images[activeImageIdx] ?? product.images[0];
  const isOut = product.stock <= 0;
  const isLow = product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD;

  const variantLabel = [selectedColor, selectedSize, selectedMaterial].filter(Boolean).join(' / ') || 'Standard';

  const handleAdd = () => {
    addToCart(product, variantLabel, quantity, true);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleOrderNow = () => {
    addToCart(product, variantLabel, quantity, false);
    navigate('/checkout');
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-10 lg:py-16">
      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#6E6053] dark:text-[#B5A592] hover:text-[#121011] dark:hover:text-[#FAF7F2] transition-colors"
      >
        <ArrowLeft className={`h-3.5 w-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`} aria-hidden="true" />
        <span>{t.backToShop}</span>
      </Link>

      {/* Contiguous gallery + purchase module */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3EDE2] dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]">
            <LuxuryImage
              src={activeImg?.image_path ?? ''}
              alt={displayName}
              focalPoint={activeImg?.focal_point}
              loading="eager"
              className="h-full w-full"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-20 w-24 shrink-0 overflow-hidden border transition-colors cursor-pointer ${
                    idx === activeImageIdx
                      ? 'border-[#C8A252] ring-1 ring-[#C8A252]'
                      : 'border-[#E5D8C3] dark:border-[#2F282A] opacity-75 hover:opacity-100'
                  }`}
                >
                  <LuxuryImage
                    src={img.image_path}
                    alt={`${displayName} ${idx + 1}`}
                    focalPoint={img.focal_point}
                    className="h-full w-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Purchase Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs text-[#6E6053] dark:text-[#B5A592]">
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-semibold ${
                isOut
                  ? 'text-[#5B1A26] dark:text-[#E898A6]'
                  : isLow
                    ? 'text-[#8C5B1A] dark:text-[#E2B86A]'
                    : 'text-[#4D5D4E] dark:text-[#A5C2A7]'
              }`}
            >
              {isOut
                ? t.outOfStock
                : isLow
                  ? `${t.lowStock} (${product.stock} ${t.leftInStock})`
                  : `${t.inStock} (${product.stock})`}
            </span>
          </div>

          <h1
            className="mt-3 text-2xl sm:text-3xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
            style={{
              fontFamily:
                locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
            }}
          >
            {displayName}
          </h1>

          <p className="mt-4 text-2xl font-semibold text-[#121011] dark:text-[#C8A252] tabular-nums">
            {formatDZD(product.price, locale)}
          </p>

          <p className="mt-5 text-sm text-[#4A4143] dark:text-[#CFC4B2] leading-relaxed">
            {displayDesc}
          </p>

          {/* Variants */}
          <div className="mt-7 space-y-5 border-t border-[#E5D8C3] dark:border-[#2F282A] pt-6">
            {product.variants_json.colors && product.variants_json.colors.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#1A1617] dark:text-[#FAF7F2] mb-2">
                  {t.colorLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants_json.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedColor === color
                          ? 'bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] border-[#121011] dark:border-[#C8A252]'
                          : 'border-[#E5D8C3] dark:border-[#2F282A] text-[#4A4143] dark:text-[#D5C9B7] hover:border-[#C8A252]'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variants_json.sizes && product.variants_json.sizes.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#1A1617] dark:text-[#FAF7F2] mb-2">
                  {t.sizeLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants_json.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedSize === size
                          ? 'bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] border-[#121011] dark:border-[#C8A252]'
                          : 'border-[#E5D8C3] dark:border-[#2F282A] text-[#4A4143] dark:text-[#D5C9B7] hover:border-[#C8A252]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variants_json.materials && product.variants_json.materials.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#1A1617] dark:text-[#FAF7F2] mb-2">
                  {t.materialLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants_json.materials.map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setSelectedMaterial(mat)}
                      className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedMaterial === mat
                          ? 'bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] border-[#121011] dark:border-[#C8A252]'
                          : 'border-[#E5D8C3] dark:border-[#2F282A] text-[#4A4143] dark:text-[#D5C9B7] hover:border-[#C8A252]'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {!isOut && (
              <div className="flex items-center gap-4 pt-1">
                <div className="inline-flex items-center border border-[#E5D8C3] dark:border-[#2F282A]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center text-[#1A1617] dark:text-[#FAF7F2] hover:bg-[#F3EDE2] dark:hover:bg-[#2A2324] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#1A1617] dark:text-[#FAF7F2]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="flex h-10 w-10 items-center justify-center text-[#1A1617] dark:text-[#FAF7F2] hover:bg-[#F3EDE2] dark:hover:bg-[#2A2324] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary CTAs */}
          <div className="mt-7 flex flex-col gap-3">
            <button
              type="button"
              disabled={isOut}
              onClick={handleAdd}
              className="flex w-full items-center justify-center gap-2 bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] px-6 py-3.5 text-sm font-semibold hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t.addedToCart}</span>
                </>
              ) : (
                <span>{isOut ? t.outOfStock : t.addToCart}</span>
              )}
            </button>

            <button
              type="button"
              disabled={isOut}
              onClick={handleOrderNow}
              className="flex w-full items-center justify-center border border-[#5B1A26] dark:border-[#E5D8C3] text-[#5B1A26] dark:text-[#FAF7F2] px-6 py-3 text-sm font-semibold hover:bg-[#5B1A26] hover:text-[#FAF7F2] dark:hover:bg-[#FAF7F2] dark:hover:text-[#121011] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {t.orderNow}
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E5D8C3] dark:border-[#2F282A] space-y-2.5 text-xs text-[#6E6053] dark:text-[#B5A592]">
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#C8A252] shrink-0" aria-hidden="true" />
              <span>{t.codNote}</span>
            </p>
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#C8A252] shrink-0" aria-hidden="true" />
              <span>{t.trustShippingDesc}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E5D8C3] dark:border-[#2F282A]">
          <h2
            className="text-2xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
            style={{
              fontFamily:
                locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
            }}
          >
            {t.relatedHeading}
          </h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                category={categories.find((c) => c.id === item.category_id)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
