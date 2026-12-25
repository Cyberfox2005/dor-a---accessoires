import { type FormEvent, useMemo, useState } from 'react';
import { Building2, Home, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { calculateOrderTotals, formatDZD, isValidAlgerianPhone } from '../../shared/pricing';
import type { DeliveryType } from '../../shared/types';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from '../components/LuxuryImage';

export function CheckoutPage() {
  const { locale, t, cart, shippingRates, clearCart, setLastOrder, refreshStore } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilayaCode, setWilayaCode] = useState('16');
  const [commune, setCommune] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('home');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedRate = useMemo(
    () => shippingRates.find((r) => r.wilaya_code === wilayaCode),
    [shippingRates, wilayaCode],
  );

  const totals = useMemo(
    () => calculateOrderTotals(cart, selectedRate, deliveryType),
    [cart, selectedRate, deliveryType],
  );

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-24 text-center">
        <h1
          className="text-3xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
          style={{
            fontFamily:
              locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
          }}
        >
          {t.emptyCart}
        </h1>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] px-6 py-3 text-sm font-semibold"
        >
          {t.continueShopping}
        </Link>
      </main>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 2) {
      setFormError(
        locale === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.',
      );
      return;
    }
    if (!isValidAlgerianPhone(phone)) {
      setFormError(
        locale === 'ar'
          ? 'يرجى إدخال رقم هاتف جزائري صحيح (05/06/07).'
          : 'Please enter a valid Algerian phone number starting with 05, 06, or 07.',
      );
      return;
    }
    if (!wilayaCode || !selectedRate) {
      setFormError(locale === 'ar' ? 'يرجى اختيار الولاية.' : 'Please select your wilaya.');
      return;
    }
    if (commune.trim().length < 2) {
      setFormError(locale === 'ar' ? 'يرجى إدخال اسم البلدية.' : 'Please enter your commune.');
      return;
    }
    if (deliveryType === 'home' && address.trim().length < 4) {
      setFormError(
        locale === 'ar' ? 'يرجى إدخال عنوان التوصيل.' : 'Please enter your delivery address.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customer_name: customerName.trim(),
        phone: phone.trim(),
        wilaya_code: wilayaCode,
        commune: commune.trim(),
        address: address.trim(),
        delivery_type: deliveryType,
        notes: notes.trim(),
        items: cart.map((i) => ({
          product_id: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        })),
      });
      setLastOrder(res.data);
      clearCart();
      void refreshStore();
      navigate(`/order-confirmation/${res.data.reference}`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
      <div className="pb-8 border-b border-[#E5D8C3] dark:border-[#2F282A]">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
          style={{
            fontFamily:
              locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
          }}
        >
          {t.checkoutTitle}
        </h1>
        <p className="mt-2 text-sm text-[#6E6053] dark:text-[#B5A592]">{t.checkoutSubtitle}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Single-step COD form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-6 sm:p-8 space-y-5"
          noValidate
        >
          {formError && (
            <div
              role="alert"
              className="border border-[#5B1A26] bg-[#5B1A26]/5 dark:bg-[#5B1A26]/25 px-4 py-3 text-sm text-[#5B1A26] dark:text-[#F4B6C2]"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="cod-name" className="block text-xs font-semibold mb-1.5">
                {t.fullName} *
              </label>
              <input
                id="cod-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={locale === 'ar' ? 'أمينـة بن علي' : 'Amina Benali'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cod-phone" className="block text-xs font-semibold mb-1.5">
                {t.phone} *
              </label>
              <input
                id="cod-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0551 23 45 67"
                dir="ltr"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="cod-wilaya" className="block text-xs font-semibold mb-1.5">
                {t.wilaya} *
              </label>
              <select
                id="cod-wilaya"
                value={wilayaCode}
                onChange={(e) => setWilayaCode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
              >
                <option value="">{t.selectWilaya}</option>
                {shippingRates.map((rate) => (
                  <option key={rate.id} value={rate.wilaya_code}>
                    {rate.wilaya_code} — {locale === 'ar' ? rate.wilaya_name_ar : rate.wilaya_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cod-commune" className="block text-xs font-semibold mb-1.5">
                {t.commune} *
              </label>
              <input
                id="cod-commune"
                type="text"
                required
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                placeholder={locale === 'ar' ? 'حيدرة' : 'Hydra'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
              />
            </div>
          </div>

          {/* Delivery Type */}
          <div>
            <p className="block text-xs font-semibold mb-2">{t.deliveryType} *</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryType('home')}
                aria-pressed={deliveryType === 'home'}
                className={`flex items-center justify-between px-4 py-3 border text-start transition-colors cursor-pointer ${
                  deliveryType === 'home'
                    ? 'border-[#C8A252] bg-[#C8A252]/15 text-[#121011] dark:text-[#FAF7F2] ring-1 ring-[#C8A252]'
                    : 'border-[#E5D8C3] dark:border-[#2F282A] hover:border-[#C8A252]'
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Home className="h-4 w-4 text-[#C8A252]" aria-hidden="true" />
                  {t.homeDelivery}
                </span>
                <span className="text-xs font-semibold tabular-nums">
                  {selectedRate ? formatDZD(selectedRate.home_price, locale) : '—'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('desk')}
                aria-pressed={deliveryType === 'desk'}
                className={`flex items-center justify-between px-4 py-3 border text-start transition-colors cursor-pointer ${
                  deliveryType === 'desk'
                    ? 'border-[#C8A252] bg-[#C8A252]/15 text-[#121011] dark:text-[#FAF7F2] ring-1 ring-[#C8A252]'
                    : 'border-[#E5D8C3] dark:border-[#2F282A] hover:border-[#C8A252]'
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <Building2 className="h-4 w-4 text-[#C8A252]" aria-hidden="true" />
                  {t.stopDesk}
                </span>
                <span className="text-xs font-semibold tabular-nums">
                  {selectedRate ? formatDZD(selectedRate.desk_price, locale) : '—'}
                </span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="cod-address" className="block text-xs font-semibold mb-1.5">
              {deliveryType === 'home' ? `${t.address} *` : t.addressOptional}
            </label>
            <input
              id="cod-address"
              type="text"
              required={deliveryType === 'home'}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={
                deliveryType === 'home'
                  ? locale === 'ar'
                    ? 'الحي، الشارع، رقم العمارة'
                    : locale === 'en'
                      ? 'Street, District, Building'
                      : 'Rue, Cité, Bâtiment'
                  : locale === 'ar'
                    ? 'مكتب التوصيل المفضل'
                    : locale === 'en'
                      ? 'Preferred Stop-Desk office'
                      : 'Bureau Stop-Desk préféré'
              }
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cod-notes" className="block text-xs font-semibold mb-1.5">
              {t.notes}
            </label>
            <textarea
              id="cod-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] dark:bg-[#121011] border border-[#E5D8C3] dark:border-[#2F282A] focus:border-[#C8A252] focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] py-3.5 text-sm font-semibold hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? t.placingOrder
              : `${t.placeOrder} · ${formatDZD(totals.totalAmount, locale)}`}
          </button>

          <p className="flex items-center justify-center gap-2 text-xs text-[#6E6053] dark:text-[#B5A592]">
            <ShieldCheck className="h-4 w-4 text-[#C8A252]" aria-hidden="true" />
            <span>{t.codNote}</span>
          </p>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-6 sm:p-8">
          <h2
            className="text-xl font-semibold text-[#121011] dark:text-[#FAF7F2] pb-4 border-b border-[#E5D8C3] dark:border-[#2F282A]"
            style={{
              fontFamily:
                locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
            }}
          >
            {t.orderSummary}
          </h2>

          <ul className="divide-y divide-[#F0E8DA] dark:divide-[#2A2324] my-4">
            {cart.map((item) => (
              <li key={item.key} className="flex items-center gap-3.5 py-3">
                <div className="h-14 w-16 shrink-0 overflow-hidden bg-[#F3EDE2] dark:bg-[#231D1F] border border-[#E5D8C3] dark:border-[#2F282A]">
                  <LuxuryImage
                    src={item.image}
                    alt={item.name}
                    focalPoint={item.focalPoint}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-[#6E6053] dark:text-[#B5A592] truncate">
                    {item.variant} · ×{item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
                  {formatDZD(item.unitPrice * item.quantity, locale)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-3 border-t border-[#E5D8C3] dark:border-[#2F282A] pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#6E6053] dark:text-[#B5A592]">{t.subtotal}</span>
              <span className="font-medium tabular-nums">
                {formatDZD(totals.subtotal, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6E6053] dark:text-[#B5A592]">
                {t.shippingFee}
                {selectedRate
                  ? ` (${locale === 'ar' ? selectedRate.wilaya_name_ar : selectedRate.wilaya_name})`
                  : ''}
              </span>
              <span className="font-medium tabular-nums">
                {formatDZD(totals.shippingCost, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E5D8C3] dark:border-[#2F282A] pt-4 text-base font-semibold">
              <span>{t.total}</span>
              <span className="text-[#5B1A26] dark:text-[#C8A252] tabular-nums">
                {formatDZD(totals.totalAmount, locale)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
