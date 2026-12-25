import { CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { formatDZD } from '../../shared/pricing';
import { useStore } from '../context/StoreContext';

export function OrderConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();
  const { locale, t, lastOrder } = useStore();
  const order = lastOrder?.reference === reference ? lastOrder : null;

  return (
    <main className="mx-auto max-w-2xl px-4 sm:px-6 py-16 lg:py-24">
      <div className="bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A] p-8 sm:p-12 text-center">
        <CheckCircle2
          className="mx-auto h-11 w-11 text-[#C8A252] stroke-[1.5]"
          aria-hidden="true"
        />
        <h1
          className="mt-5 text-3xl font-semibold text-[#121011] dark:text-[#FAF7F2]"
          style={{
            fontFamily:
              locale === 'ar' ? '"Cairo", sans-serif' : '"Playfair Display", Georgia, serif',
          }}
        >
          {t.confirmationTitle}
        </h1>
        <p className="mt-3 text-sm text-[#6E6053] dark:text-[#B5A592]">
          {t.confirmationLead}
        </p>

        <div className="mt-8 border-y border-[#E5D8C3] dark:border-[#2F282A] py-5">
          <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">{t.referenceLabel}</p>
          <p className="mt-1.5 text-xl font-semibold tracking-[0.06em] text-[#5B1A26] dark:text-[#C8A252] tabular-nums">
            {reference || order?.reference}
          </p>
        </div>

        {order && (
          <div className="mt-6 text-start space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#4A4143] dark:text-[#CFC4B2]">
              <p>
                <strong className="text-[#1A1617] dark:text-[#FAF7F2]">{t.fullName}:</strong>{' '}
                {order.customer_name}
              </p>
              <p>
                <strong className="text-[#1A1617] dark:text-[#FAF7F2]">{t.phone}:</strong>{' '}
                <span dir="ltr" className="tabular-nums">
                  {order.phone}
                </span>
              </p>
              <p>
                <strong className="text-[#1A1617] dark:text-[#FAF7F2]">{t.wilaya}:</strong>{' '}
                {order.wilaya_code} — {order.wilaya} ({order.commune})
              </p>
              <p>
                <strong className="text-[#1A1617] dark:text-[#FAF7F2]">{t.deliveryType}:</strong>{' '}
                {order.delivery_type === 'home' ? t.homeDelivery : t.stopDesk}
              </p>
            </div>

            <div className="border-t border-[#F0E8DA] dark:border-[#2A2324] pt-4 space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2">
                  <span>
                    {item.quantity}× {item.product_name}{' '}
                    <span className="text-xs text-[#6E6053] dark:text-[#B5A592]">
                      ({item.variant})
                    </span>
                  </span>
                  <span className="tabular-nums font-medium">
                    {formatDZD(item.unit_price * item.quantity, locale)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-[#6E6053] dark:text-[#B5A592] pt-2">
                <span>{t.shippingFee}</span>
                <span className="tabular-nums">{formatDZD(order.shipping_cost, locale)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#E5D8C3] dark:border-[#2F282A]">
                <span>{t.total}</span>
                <span className="tabular-nums text-[#5B1A26] dark:text-[#C8A252]">
                  {formatDZD(order.total_amount, locale)}
                </span>
              </div>
            </div>
          </div>
        )}

        <Link
          to="/"
          className="mt-9 inline-block bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] px-8 py-3 text-sm font-semibold hover:bg-[#5B1A26] dark:hover:bg-[#B48D3D] transition-colors"
        >
          {t.backHome}
        </Link>
      </div>
    </main>
  );
}
