import { Minus, Plus, Trash2, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDZD } from '../../shared/pricing';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from './LuxuryImage';

export function CartDrawer() {
  const {
    locale,
    dir,
    t,
    cart,
    cartSubtotal,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
    >
      <div
        className="fixed inset-0 bg-[#121011]/60 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] dark:bg-[#121011] text-[#1A1617] dark:text-[#FAF7F2] shadow-2xl ${
          dir === 'rtl' ? 'border-e' : 'border-s'
        } border-[#E5D8C3] dark:border-[#2F282A]`}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E5D8C3] dark:border-[#2F282A]">
          <h2
            className="text-xl font-semibold"
            style={{
              fontFamily:
                locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
            }}
          >
            {t.cartTitle}
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center text-[#5B4F43] dark:text-[#CFC4B2] hover:text-[#121011] dark:hover:text-[#FAF7F2] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="text-sm text-[#6E6053] dark:text-[#B5A592]">{t.emptyCart}</p>
              <Link
                to="/shop"
                onClick={() => setCartOpen(false)}
                className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011]"
              >
                {t.continueShopping}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5D8C3] dark:divide-[#2F282A]">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="h-20 w-20 sm:w-24 shrink-0 overflow-hidden bg-[#F3EDE2] dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]"
                  >
                    <LuxuryImage
                      src={item.image}
                      alt={item.name}
                      focalPoint={item.focalPoint}
                      className="h-full w-full"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold hover:text-[#C8A252] transition-colors truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`${t.remove} ${item.name}`}
                        className="text-[#8A7A68] hover:text-[#5B1A26] dark:hover:text-[#E898A6] cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6E6053] dark:text-[#B5A592] truncate">
                      {item.variant}
                    </p>
                    <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#E5D8C3] dark:border-[#2F282A] bg-white dark:bg-[#1C1819]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.name}`}
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-[#F3EDE2] dark:hover:bg-[#2A2324] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.name}`}
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-[#F3EDE2] dark:hover:bg-[#2A2324] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
                        {formatDZD(item.unitPrice * item.quantity, locale)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#E5D8C3] dark:border-[#2F282A] px-6 py-5 bg-white dark:bg-[#1C1819]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E6053] dark:text-[#B5A592]">{t.subtotal}</span>
              <span className="text-base font-semibold tabular-nums">
                {formatDZD(cartSubtotal, locale)}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#7D6E5D] dark:text-[#A89A87]">
              {t.shippingAtCheckout}
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 w-full bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] py-3.5 text-sm font-semibold hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] transition-colors cursor-pointer"
            >
              {t.proceedCheckout}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
