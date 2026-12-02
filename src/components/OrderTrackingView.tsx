import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { STORE_VPA } from '../data/products';
import { OrderRecord } from '../types/store';
import { formatINR } from '../utils/format';
import { downloadOrderInvoice, InvoiceModal } from './InvoiceModal';
import { ShoeImage } from './ShoeImage';

interface OrderTrackingViewProps {
  orders: OrderRecord[];
  activeOrderId: string;
  onSelectOrderId: (id: string) => void;
  onBackToShop: () => void;
}

const STAGES = [
  {
    title: 'Order Confirmed',
    desc: 'Payment verified and pair reserved at GOODLUCK SHOEMART studio.',
    icon: CheckCircle2,
  },
  {
    title: 'Quality Inspection',
    desc: 'Stitch density, sole finish, and leather conditioning inspected.',
    icon: ShieldCheck,
  },
  {
    title: 'Dispatched via Express',
    desc: 'Handed to insured courier partner from Bandra West, Mumbai.',
    icon: Truck,
  },
  {
    title: 'Delivered',
    desc: 'Parcel signed and delivered with 30-day fit guarantee.',
    icon: PackageCheck,
  },
];

export function OrderTrackingView({
  orders,
  activeOrderId,
  onSelectOrderId,
  onBackToShop,
}: OrderTrackingViewProps) {
  const [lookupInput, setLookupInput] = useState(activeOrderId);
  const [notFoundError, setNotFoundError] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  const activeOrder =
    orders.find((o) => o.orderId.toUpperCase() === activeOrderId.toUpperCase()) || orders[0];

  const invoiceNo = activeOrder ? activeOrder.invoiceNumber || `INV-${activeOrder.orderId}` : '';
  const isPaid = activeOrder
    ? (activeOrder.paymentStatus ?? (activeOrder.paymentMethod === 'upi' ? 'Paid' : 'Pending')) ===
      'Paid'
    : false;
  const payeeUpi = activeOrder?.payeeUpiId || STORE_VPA;

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = lookupInput.trim().toUpperCase();
    const match = orders.find((o) => o.orderId.toUpperCase() === trimmed);
    if (match) {
      setNotFoundError(false);
      onSelectOrderId(match.orderId);
    } else {
      setNotFoundError(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Continue Shopping</span>
      </button>

      {/* Header & Order Lookup */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Customer Care &amp; Fulfillment
          </span>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface mt-1">
            Order Confirmation &amp; Tracking
          </h1>
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          <div className="relative flex items-center sm:w-64">
            <Search className="w-4 h-4 text-light-outline absolute left-3.5 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => {
                setLookupInput(e.target.value);
                if (notFoundError) setNotFoundError(false);
              }}
              placeholder="Order ID (e.g. GL-2026-8412)"
              aria-label="Enter Order ID"
              className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2.5 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
          >
            Track Order
          </button>
        </form>
      </div>

      {notFoundError && (
        <div role="alert" className="mb-6 rounded-lg bg-light-error-container text-light-on-error-container px-4 py-3 font-body text-body-md">
          No order found matching &ldquo;{lookupInput}&rdquo;. Try selecting one of your recent orders below.
        </div>
      )}

      {/* Recent Order Switcher */}
      {orders.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary mr-2">
            Your Orders:
          </span>
          {orders.map((ord) => {
            const isActive = activeOrder && ord.orderId === activeOrder.orderId;
            return (
              <button
                key={ord.orderId}
                type="button"
                onClick={() => {
                  setLookupInput(ord.orderId);
                  setNotFoundError(false);
                  onSelectOrderId(ord.orderId);
                }}
                className={`px-3.5 py-1.5 rounded-full border font-mono text-mono-md transition-colors ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {ord.orderId}
              </button>
            );
          })}
        </div>
      )}

      {activeOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Confirmation & Timeline */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-6 sm:p-8 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-wider text-success">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{STAGES[activeOrder.stageIndex]?.title || 'Order Confirmed'}</span>
                </span>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  {activeOrder.placedAt}
                </span>
              </div>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Order #{activeOrder.orderId} Confirmed — {activeOrder.stageIndex >= 2 ? 'In Transit' : 'Preparing Shipment'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Estimated Express Delivery by <strong className="font-semibold text-light-on-surface">{activeOrder.estimatedDelivery}</strong>.
              </p>

              {/* Customer Invoice Banner */}
              <div className="mt-2 pt-4 border-t border-light-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                      Official Tax Invoice
                    </span>
                    <span className="font-mono text-mono-md font-semibold text-light-on-surface">
                      {invoiceNo}
                    </span>
                  </div>
                  <p
                    className={`inline-flex items-center gap-1.5 font-body text-body-sm ${
                      isPaid ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {isPaid ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          Paid {formatINR(activeOrder.total)}
                          {activeOrder.paymentMethod === 'upi' ? ` · UPI (${payeeUpi})` : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Payment Pending (Cash on Delivery · {formatINR(activeOrder.total)})</span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInvoiceOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span>View Invoice</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadOrderInvoice(activeOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Fulfillment Timeline */}
            <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm">
              <h3 className="font-headline text-headline-md text-light-on-surface mb-6">
                Fulfillment Progress
              </h3>
              <ol className="flex flex-col gap-6">
                {STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  const completed = idx <= activeOrder.stageIndex;
                  const isCurrent = idx === activeOrder.stageIndex;
                  return (
                    <li key={stage.title} className="flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                          completed
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-low text-light-outline border-light-outline-variant'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="flex-1 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-title text-title-md text-light-on-surface">
                            {stage.title}
                          </h4>
                          {isCurrent && (
                            <span className="font-label text-label-sm text-success">
                              · Current Stage
                            </span>
                          )}
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          {stage.desc}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Delivery & Payment Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                  Shipping Destination
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-2">
                  {activeOrder.address.fullName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  {activeOrder.address.street}
                  <br />
                  {activeOrder.address.city}, {activeOrder.address.state} {activeOrder.address.pincode}
                </p>
                <p className="font-mono text-mono-md text-light-on-surface mt-2 tabular-nums">
                  {activeOrder.address.phone}
                </p>
              </div>

              <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                  Payment Verification
                </span>
                <p className="font-title text-title-md text-light-on-surface mt-2 uppercase">
                  {activeOrder.paymentMethod === 'upi' ? 'Instant UPI' : 'Cash on Delivery'}
                </p>
                <p className="font-mono text-mono-md text-light-on-surface-variant mt-1">
                  Invoice: {invoiceNo}
                </p>
                <p className="font-mono text-mono-md text-light-on-surface-variant mt-0.5">
                  Ref: {activeOrder.paymentRef}
                </p>
                {activeOrder.paymentMethod === 'upi' && (
                  <p className="font-mono text-mono-md text-light-secondary mt-0.5">
                    Payee UPI: {payeeUpi}
                  </p>
                )}
                <p
                  className={`inline-flex items-center gap-1.5 font-body text-body-sm mt-2 ${
                    isPaid ? 'text-success' : 'text-warning'
                  }`}
                >
                  {isPaid ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Paid {formatINR(activeOrder.total)}</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Collect {formatINR(activeOrder.total)} on arrival</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Receipt Summary */}
          <aside className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm flex flex-col gap-5">
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Receipt Summary
            </h3>

            <div className="flex flex-col gap-3">
              {activeOrder.items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex items-center gap-3 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40"
                >
                  <ShoeImage
                    src={item.img}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="w-16 h-16 rounded-md object-cover bg-light-surface-container-lowest shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      UK {item.size} · Qty {item.qty}
                    </p>
                  </div>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums shrink-0">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant/50">
              <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(activeOrder.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                <span>Express Shipping</span>
                <span className="tabular-nums text-success">
                  {activeOrder.shipping === 0 ? 'Free' : formatINR(activeOrder.shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between font-headline text-headline-md text-light-on-surface pt-3 border-t border-light-outline-variant/50">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(activeOrder.total)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setInvoiceOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-light-primary text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>View / Print Tax Invoice</span>
              </button>
              <button
                type="button"
                onClick={onBackToShop}
                className="w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </aside>
        </div>
      )}

      <InvoiceModal
        order={invoiceOpen && activeOrder ? activeOrder : null}
        viewerRole="customer"
        onClose={() => setInvoiceOpen(false)}
      />
    </div>
  );
}
