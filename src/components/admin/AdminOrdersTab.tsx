import { useState } from 'react';
import { Download, Eye, X } from 'lucide-react';
import { formatDZD } from '../../../shared/pricing';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../../../shared/types';
import { api } from '../../lib/api';
import { useStore } from '../../context/StoreContext';

interface AdminOrdersTabProps {
  token: string;
  orders: Order[];
  statusFilter: string;
  onFilterChange: (status: string) => void;
  onOrdersUpdated: () => Promise<void>;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'text-[#8C5B1A] dark:text-[#E2B86A]',
  Confirmed: 'text-[#2D5B7A] dark:text-[#86BFE6]',
  Shipped: 'text-[#5A3F7A] dark:text-[#C5A7E8]',
  Delivered: 'text-[#3B6242] dark:text-[#98C9A1]',
  Cancelled: 'text-[#5B1A26] dark:text-[#E898A6]',
};

export function AdminOrdersTab({
  token,
  orders,
  statusFilter,
  onFilterChange,
  onOrdersUpdated,
}: AdminOrdersTabProps) {
  const { locale, t } = useStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    setError(null);
    setUpdatingId(orderId);
    try {
      const res = await api.updateOrderStatus(token, orderId, status);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(res.data);
      }
      await onOrdersUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExport = async () => {
    setError(null);
    setExporting(true);
    try {
      const blob = await api.exportOrdersCsv(token, statusFilter);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dorea-orders-${statusFilter.toLowerCase()}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  const filterOptions = ['All', ...ORDER_STATUSES];

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="border border-[#5B1A26] bg-[#5B1A26]/5 px-4 py-2.5 text-xs text-[#5B1A26] dark:text-[#F4B6C2]"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter orders">
          {filterOptions.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onFilterChange(st)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#121011] dark:bg-[#C8A252] text-[#FAF7F2] dark:text-[#121011] border-[#121011] dark:border-[#C8A252]'
                  : 'border-[#E5D8C3] dark:border-[#2F282A] text-[#5B4F43] dark:text-[#CFC4B2] hover:border-[#C8A252]'
              }`}
            >
              {st === 'All' ? 'All' : t.statusLabels[st as OrderStatus]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting || orders.length === 0}
          className="inline-flex items-center gap-2 border border-[#121011] dark:border-[#C8A252] text-[#121011] dark:text-[#C8A252] px-4 py-2 text-xs font-semibold hover:bg-[#121011] hover:text-[#FAF7F2] dark:hover:bg-[#C8A252] dark:hover:text-[#121011] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.exportCsv}</span>
        </button>
      </div>

      <div className="overflow-x-auto bg-white dark:bg-[#1C1819] border border-[#E5D8C3] dark:border-[#2F282A]">
        <table className="w-full text-start text-sm border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-[#E5D8C3] dark:border-[#2F282A] text-xs text-[#6E6053] dark:text-[#B5A592]">
              <th className="py-3.5 px-4 text-start font-semibold">Reference</th>
              <th className="py-3.5 px-4 text-start font-semibold">Customer</th>
              <th className="py-3.5 px-4 text-start font-semibold">Wilaya</th>
              <th className="py-3.5 px-4 text-start font-semibold">Type</th>
              <th className="py-3.5 px-4 text-end font-semibold">Total</th>
              <th className="py-3.5 px-4 text-start font-semibold">Status</th>
              <th className="py-3.5 px-4 text-end font-semibold">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0E8DA] dark:divide-[#2A2324]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-[#6E6053] dark:text-[#B5A592]">
                  No orders found for this status.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF7F2]/60 dark:hover:bg-[#231D1F]/60">
                  <td className="py-3.5 px-4 font-semibold tabular-nums whitespace-nowrap">
                    {order.reference}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium">{order.customer_name}</div>
                    <div className="text-xs text-[#6E6053] dark:text-[#B5A592] tabular-nums" dir="ltr">
                      {order.phone}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {order.wilaya_code} · {order.wilaya}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#6E6053] dark:text-[#B5A592]">
                    {order.delivery_type === 'home' ? t.homeDelivery : t.stopDesk}
                  </td>
                  <td className="py-3.5 px-4 text-end font-semibold tabular-nums whitespace-nowrap">
                    {formatDZD(order.total_amount, locale)}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Status for order ${order.reference}`}
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) => void handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className={`bg-transparent border border-[#E5D8C3] dark:border-[#2F282A] px-2.5 py-1 text-xs font-semibold focus:border-[#C8A252] focus:outline-none ${STATUS_STYLE[order.status]}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s} className="text-[#1A1617] bg-white">
                          {t.statusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-end">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      aria-label={`View order ${order.reference}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B1A26] dark:text-[#C8A252] hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order detail drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Order ${selectedOrder.reference}`}
        >
          <div
            className="fixed inset-0 bg-[#121011]/60"
            onClick={() => setSelectedOrder(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] dark:bg-[#121011] border-s border-[#E5D8C3] dark:border-[#2F282A] p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5D8C3] dark:border-[#2F282A]">
              <div>
                <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">Order Detail</p>
                <h3 className="text-lg font-semibold tabular-nums">{selectedOrder.reference}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="h-9 w-9 flex items-center justify-center hover:text-[#C8A252] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div>
                <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">Customer</p>
                <p className="font-semibold">{selectedOrder.customer_name}</p>
                <p className="tabular-nums text-xs mt-0.5" dir="ltr">
                  {selectedOrder.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">Delivery</p>
                <p>
                  {selectedOrder.wilaya_code} — {selectedOrder.wilaya}, {selectedOrder.commune}
                </p>
                <p className="text-xs text-[#6E6053] dark:text-[#B5A592] mt-0.5">
                  {selectedOrder.delivery_type === 'home' ? t.homeDelivery : t.stopDesk} ·{' '}
                  {selectedOrder.address}
                </p>
              </div>
              {selectedOrder.notes && (
                <div>
                  <p className="text-xs text-[#6E6053] dark:text-[#B5A592]">Notes</p>
                  <p className="text-xs mt-0.5">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-[#E5D8C3] dark:border-[#2F282A]">
                <p className="text-xs font-semibold mb-2">Items Ordered</p>
                <ul className="space-y-2.5">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2 text-xs">
                      <span>
                        <strong>{item.quantity}×</strong> {item.product_name}
                        {item.variant ? ` (${item.variant})` : ''}
                      </span>
                      <span className="tabular-nums font-semibold whitespace-nowrap">
                        {formatDZD(item.unit_price * item.quantity, locale)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E5D8C3] dark:border-[#2F282A] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6E6053] dark:text-[#B5A592]">{t.subtotal}</span>
                  <span className="tabular-nums">{formatDZD(selectedOrder.subtotal, locale)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6E6053] dark:text-[#B5A592]">{t.shippingFee}</span>
                  <span className="tabular-nums">
                    {formatDZD(selectedOrder.shipping_cost, locale)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 text-sm font-semibold border-t border-[#E5D8C3] dark:border-[#2F282A]">
                  <span>{t.total}</span>
                  <span className="tabular-nums text-[#5B1A26] dark:text-[#C8A252]">
                    {formatDZD(selectedOrder.total_amount, locale)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
