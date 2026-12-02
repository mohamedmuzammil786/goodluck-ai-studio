import { FormEvent, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, QrCode, ShieldCheck, Truck } from 'lucide-react';
import { STORE_VPA } from '../data/products';
import { BagItem, OrderRecord, PaymentMethod, ShippingAddress } from '../types/store';
import { calculateShipping, formatINR } from '../utils/format';
import { ShoeImage } from './ShoeImage';

interface CheckoutViewProps {
  items: BagItem[];
  onBackToShop: () => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

function buildQrMatrix(seedText: string, size = 21): boolean[][] {
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }

      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = ((hash >>> 3) & 1) === 1;
    }
  }

  return grid;
}

export function CheckoutView({ items, onBackToShop, onPlaceOrder }: CheckoutViewProps) {
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm' | 'BHIM'>('GPay');
  const [customerUpiId, setCustomerUpiId] = useState('');
  const [upiUtrRef, setUpiUtrRef] = useState('');
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = calculateShipping(subtotal);
  const total = subtotal + shipping;

  const qrMatrix = useMemo(
    () => buildQrMatrix(`upi://pay?pa=${STORE_VPA}&am=${total}&cu=INR`),
    [total]
  );

  const handleCopyVpa = () => {
    navigator.clipboard?.writeText(STORE_VPA).catch(() => {});
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (
      !address.fullName.trim() ||
      !address.phone.trim() ||
      !address.email.trim() ||
      !address.street.trim() ||
      !address.city.trim() ||
      !/^\d{6}$/.test(address.pincode.trim())
    ) {
      setErrorMsg('Please complete all delivery fields including a valid 6-digit PIN code.');
      return;
    }

    setErrorMsg('');
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const deliveryDate = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const formattedNow = now.toLocaleDateString('en-IN', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    const formattedDelivery = deliveryDate.toLocaleDateString('en-IN', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    const orderId = `GL-2026-${orderNum}`;
    const trimmedUtr = upiUtrRef.trim();
    const newOrder: OrderRecord = {
      orderId,
      invoiceNumber: `INV-${orderId}`,
      placedAt: `${formattedNow} · Just now`,
      estimatedDelivery: formattedDelivery,
      items: items.map((item) => ({ ...item })),
      subtotal,
      shipping,
      total,
      paymentMethod,
      paymentStatus: paymentMethod === 'upi' ? 'Paid' : 'Pending',
      paymentRef:
        paymentMethod === 'upi'
          ? trimmedUtr || `UPI-${upiApp.toUpperCase()}-${Math.floor(10000000 + Math.random() * 90000000)}`
          : 'COD-VERIFY',
      ...(paymentMethod === 'upi' ? { payeeUpiId: STORE_VPA } : {}),
      address: { ...address },
      stageIndex: 0,
    };

    onPlaceOrder(newOrder);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center gap-4">
        <h1 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface">
          Your Shopping Bag is Empty
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant max-w-md">
          Select a pair from our curated footwear catalog before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="px-7 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
        >
          Browse Footwear Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Storefront</span>
      </button>

      <div className="mb-8">
        <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
          Secure Direct-to-Door Checkout
        </span>
        <h1 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface mt-1">
          Delivery &amp; UPI Payment
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Address & Payment */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Delivery Details */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm flex flex-col gap-5">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              1. Delivery Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                <input
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  placeholder="Rohan Kapoor"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Mobile Number</span>
                <input
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="+91 98204 51120"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Email for Receipt</span>
              <input
                type="email"
                required
                value={address.email}
                onChange={(e) => setAddress({ ...address, email: e.target.value })}
                placeholder="rohan@domain.in"
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Street Address &amp; Landmark</span>
              <input
                type="text"
                required
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                placeholder="14 Pali Hill, Near Zigzag Road"
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">City</span>
                <input
                  type="text"
                  required
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="Mumbai"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">State</span>
                <input
                  type="text"
                  required
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  placeholder="Maharashtra"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">PIN Code</span>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value.replace(/\D/g, '') })}
                  placeholder="400050"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>
          </section>

          {/* Payment Selection */}
          <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm flex flex-col gap-5">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`flex items-center gap-2.5 p-3.5 rounded-lg border text-left transition-colors ${
                  paymentMethod === 'upi'
                    ? 'border-light-primary bg-light-secondary-container/50 text-light-on-surface'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                <QrCode className="w-5 h-5 shrink-0" aria-hidden="true" />
                <div>
                  <span className="block font-label text-label-md">Instant UPI</span>
                  <span className="block font-body text-body-sm text-light-secondary">QR / GPay / PhonePe / Paytm</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-center gap-2.5 p-3.5 rounded-lg border text-left transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-light-primary bg-light-secondary-container/50 text-light-on-surface'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary'
                }`}
              >
                <Truck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <div>
                  <span className="block font-label text-label-md">Cash on Delivery</span>
                  <span className="block font-body text-body-sm text-light-secondary">Pay Cash or UPI at Door</span>
                </div>
              </button>
            </div>

            {paymentMethod === 'upi' && (
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-5 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 flex flex-col items-center gap-3">
                  <div className="bg-white p-3 rounded-lg border border-light-outline-variant/60 shadow-sm">
                    <svg
                      viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                      className="w-36 h-36"
                      role="img"
                      aria-label={`UPI QR Code for ${formatINR(total)}`}
                    >
                      <rect width={qrMatrix.length} height={qrMatrix.length} fill="#FFFFFF" />
                      {qrMatrix.map((row, r) =>
                        row.map((cell, c) =>
                          cell ? (
                            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1C1C19" />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    Pay {formatINR(total)}
                  </span>
                </div>

                <div className="sm:col-span-7 flex flex-col gap-4">
                  <div>
                    <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                      Merchant UPI ID
                    </span>
                    <div className="mt-1 flex items-center justify-between gap-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2">
                      <span className="font-mono text-mono-md text-light-on-surface truncate">
                        {STORE_VPA}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyVpa}
                        className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline shrink-0"
                      >
                        {copiedVpa ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary block mb-2">
                      Select UPI App
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(['GPay', 'PhonePe', 'Paytm', 'BHIM'] as const).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm transition-colors ${
                            upiApp === app
                              ? 'bg-light-primary text-light-on-primary border-light-primary'
                              : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Your UPI ID (optional)
                      </span>
                      <input
                        type="text"
                        value={customerUpiId}
                        onChange={(e) => setCustomerUpiId(e.target.value)}
                        placeholder="yourname@okhdfcbank"
                        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        UPI UTR / Txn Ref (optional)
                      </span>
                      <input
                        type="text"
                        value={upiUtrRef}
                        onChange={(e) => setUpiUtrRef(e.target.value)}
                        placeholder="e.g. 433219847201"
                        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 p-5 flex flex-col gap-2">
                <p className="font-title text-title-md text-light-on-surface">
                  Cash or UPI at Delivery — {formatINR(total)}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Pay the courier in cash or via UPI scan upon inspecting your footwear parcel. Free express delivery applies to orders above ₹2,999.
                </p>
              </div>
            )}

            {errorMsg && (
              <p role="alert" className="font-body text-body-sm text-light-error">
                {errorMsg}
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-8 shadow-sm flex flex-col gap-5">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Order Summary
          </h2>

          <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
            {items.map((item) => (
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

          <div className="flex flex-col gap-2.5 pt-4 border-t border-light-outline-variant/50">
            <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
              <span>Express Delivery</span>
              <span className={`tabular-nums ${shipping === 0 ? 'text-success font-medium' : ''}`}>
                {shipping === 0 ? 'Free' : formatINR(shipping)}
              </span>
            </div>
            <div className="flex items-center justify-between font-headline text-headline-md text-light-on-surface pt-3 border-t border-light-outline-variant/50">
              <span>Total Payable</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            {paymentMethod === 'upi'
              ? `I've Paid via UPI — Generate Invoice (${formatINR(total)})`
              : `Place Order (${formatINR(total)})`}
          </button>

          <div className="flex items-center justify-center gap-2 font-body text-body-sm text-light-on-surface-variant">
            <ShieldCheck className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            <span>30-Day Fit Guarantee · Easy Bandra Studio Returns</span>
          </div>
        </aside>
      </form>
    </div>
  );
}
