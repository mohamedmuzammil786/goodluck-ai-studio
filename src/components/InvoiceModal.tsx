import { useEffect } from 'react';
import { CheckCircle2, Clock, Download, Printer, X } from 'lucide-react';
import { STORE_VPA } from '../data/products';
import { OrderRecord } from '../types/store';
import { formatINR } from '../utils/format';

interface InvoiceModalProps {
  order: OrderRecord | null;
  viewerRole?: 'customer' | 'admin';
  onClose: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildStandaloneInvoiceHtml(order: OrderRecord): string {
  const invoiceNo = order.invoiceNumber || `INV-${order.orderId}`;
  const isPaid = order.paymentStatus === 'Paid';
  const upiId = order.payeeUpiId || STORE_VPA;
  const rowsHtml = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:12px 8px;border-bottom:1px solid #E5E2DD;">
          <strong>${escapeHtml(item.name)}</strong><br/>
          <span style="font-size:12px;color:#6A5C4A;">${escapeHtml(item.brand)}</span>
        </td>
        <td style="padding:12px 8px;border-bottom:1px solid #E5E2DD;text-align:center;">UK ${item.size}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #E5E2DD;text-align:center;">${item.qty}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #E5E2DD;text-align:right;font-variant-numeric:tabular-nums;">${escapeHtml(formatINR(item.price))}</td>
        <td style="padding:12px 8px;border-bottom:1px solid #E5E2DD;text-align:right;font-variant-numeric:tabular-nums;"><strong>${escapeHtml(formatINR(item.price * item.qty))}</strong></td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Invoice ${escapeHtml(invoiceNo)} — GOODLUCK SHOEMART</title>
</head>
<body style="font-family:Georgia,serif;background:#FCF9F4;color:#1C1C19;margin:0;padding:32px;">
  <div style="max-width:760px;margin:0 auto;background:#FFFFFF;border:1px solid #D0C4BE;border-radius:12px;padding:36px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #D0C4BE;padding-bottom:20px;margin-bottom:24px;">
      <div>
        <h1 style="margin:0;font-size:24px;letter-spacing:0.5px;">GOODLUCK SHOEMART</h1>
        <p style="margin:6px 0 0;font-family:sans-serif;font-size:13px;color:#4D4540;">
          42 Linking Road, Bandra West, Mumbai 400050<br/>
          +91 22 4890 3120 · care@goodluckshoemart.in<br/>
          Merchant UPI: <span style="font-family:monospace;">${escapeHtml(upiId)}</span>
        </p>
      </div>
      <div style="text-align:right;font-family:sans-serif;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6A5C4A;">Retail Tax Invoice</div>
        <div style="font-family:monospace;font-size:16px;font-weight:700;margin-top:4px;">${escapeHtml(invoiceNo)}</div>
        <div style="margin-top:6px;font-size:12px;font-weight:700;color:${isPaid ? '#1E6B3A' : '#8A5A00'};">
          ${isPaid ? 'STATUS: PAID' : 'STATUS: PAYMENT PENDING'}
        </div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;gap:24px;font-family:sans-serif;font-size:13px;margin-bottom:24px;">
      <div>
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#6A5C4A;margin-bottom:4px;">Billed &amp; Shipped To</div>
        <strong>${escapeHtml(order.address.fullName)}</strong><br/>
        ${escapeHtml(order.address.street)}<br/>
        ${escapeHtml(order.address.city)}, ${escapeHtml(order.address.state)} ${escapeHtml(order.address.pincode)}<br/>
        ${escapeHtml(order.address.phone)} · ${escapeHtml(order.address.email)}
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#6A5C4A;margin-bottom:4px;">Order &amp; Payment</div>
        Order ID: <span style="font-family:monospace;">#${escapeHtml(order.orderId)}</span><br/>
        Date: ${escapeHtml(order.placedAt)}<br/>
        Method: ${order.paymentMethod === 'upi' ? 'Instant UPI' : 'Cash on Delivery'}<br/>
        Ref: <span style="font-family:monospace;">${escapeHtml(order.paymentRef)}</span>
      </div>
    </div>

    <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;margin-bottom:24px;">
      <thead>
        <tr style="background:#F6F3EE;color:#6A5C4A;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">
          <th style="padding:10px 8px;text-align:left;">Footwear Pair</th>
          <th style="padding:10px 8px;text-align:center;">Size</th>
          <th style="padding:10px 8px;text-align:center;">Qty</th>
          <th style="padding:10px 8px;text-align:right;">Unit Price</th>
          <th style="padding:10px 8px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="margin-left:auto;max-width:280px;font-family:sans-serif;font-size:13px;">
      <div style="display:flex;justify-content:space-between;padding:4px 0;">
        <span style="color:#4D4540;">Subtotal</span>
        <span>${escapeHtml(formatINR(order.subtotal))}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;">
        <span style="color:#4D4540;">Express Shipping</span>
        <span>${order.shipping === 0 ? 'Free' : escapeHtml(formatINR(order.shipping))}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:10px 0 0;margin-top:8px;border-top:1px solid #D0C4BE;font-size:16px;font-weight:700;">
        <span>${isPaid ? 'Total Paid' : 'Total Payable'}</span>
        <span>${escapeHtml(formatINR(order.total))}</span>
      </div>
    </div>

    <p style="margin-top:28px;padding-top:16px;border-top:1px solid #E5E2DD;font-family:sans-serif;font-size:12px;color:#6A5C4A;text-align:center;">
      All prices include applicable GST. Backed by GOODLUCK SHOEMART 30-Day Fit Guarantee.
    </p>
  </div>
</body>
</html>`;
}

export function downloadOrderInvoice(order: OrderRecord) {
  const html = buildStandaloneInvoiceHtml(order);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${order.invoiceNumber || `INV-${order.orderId}`}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function InvoiceModal({ order, viewerRole = 'customer', onClose }: InvoiceModalProps) {
  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [order, onClose]);

  if (!order) return null;

  const invoiceNo = order.invoiceNumber || `INV-${order.orderId}`;
  const isPaid = order.paymentStatus === 'Paid';
  const payeeUpi = order.payeeUpiId || STORE_VPA;
  const gstIncluded = Math.round(order.total - order.total / 1.12);

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/55 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-light-surface-container-lowest rounded-xl max-w-3xl w-full shadow-2xl border border-light-outline-variant overflow-hidden my-auto">
        {/* Top Action Bar */}
        <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
              {viewerRole === 'admin' ? 'Admin Copy · Tax Invoice' : 'Customer Copy · Tax Invoice'}
            </span>
            <span className="text-light-outline" aria-hidden="true">·</span>
            <span className="font-mono text-mono-md text-light-on-surface">{invoiceNo}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={() => downloadOrderInvoice(order)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download</span>
            </button>
            <button
              type="button"
              aria-label="Close invoice"
              onClick={onClose}
              className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-center hover:bg-light-surface-container transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div id="printable-invoice-sheet" className="p-6 sm:p-8 flex flex-col gap-6 bg-light-surface-container-lowest">
          {/* Seller & Invoice Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-light-outline-variant/60">
            <div>
              <h2 id="invoice-modal-title" className="font-headline text-headline-lg text-light-on-surface">
                GOODLUCK SHOEMART
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                42 Linking Road, Bandra West, Mumbai 400050
                <br />
                +91 22 4890 3120 · care@goodluckshoemart.in
              </p>
              <p className="font-mono text-mono-md text-light-secondary mt-1.5">
                Merchant UPI: {payeeUpi}
              </p>
            </div>

            <div className="sm:text-right flex flex-col sm:items-end gap-1">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                Retail Tax Invoice
              </span>
              <span className="font-mono text-title-md font-semibold text-light-on-surface">
                {invoiceNo}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-label text-label-sm mt-1 ${
                  isPaid ? 'text-success' : 'text-warning'
                }`}
              >
                {isPaid ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>PAID IN FULL</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    <span>PAYMENT PENDING (COD)</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Billing & Payment Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-body-sm font-body">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary block mb-1.5">
                Billed &amp; Shipped To
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                {order.address.fullName}
              </p>
              <p className="text-light-on-surface-variant mt-0.5">
                {order.address.street}
                <br />
                {order.address.city}, {order.address.state} {order.address.pincode}
              </p>
              <p className="font-mono text-mono-md text-light-on-surface mt-1 tabular-nums">
                {order.address.phone} · {order.address.email}
              </p>
            </div>

            <div className="sm:text-right">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary block mb-1.5">
                Order &amp; Payment Summary
              </span>
              <p className="text-light-on-surface">
                Order ID: <span className="font-mono">#{order.orderId}</span>
              </p>
              <p className="text-light-on-surface-variant">Date: {order.placedAt}</p>
              <p className="text-light-on-surface-variant">
                Payment Mode: {order.paymentMethod === 'upi' ? 'Instant UPI' : 'Cash on Delivery'}
              </p>
              <p className="font-mono text-mono-md text-light-on-surface mt-0.5">
                Ref: {order.paymentRef}
              </p>
              {order.paymentMethod === 'upi' && (
                <p className="font-mono text-mono-md text-light-secondary">
                  Paid to: {payeeUpi}
                </p>
              )}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="overflow-x-auto border border-light-outline-variant/50 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant/50 font-label text-label-sm uppercase tracking-wider text-light-secondary">
                  <th className="py-3 px-4">Footwear Pair</th>
                  <th className="py-3 px-3 text-center">Size</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40 font-body text-body-sm">
                {order.items.map((item) => (
                  <tr key={`${item.id}-${item.size}`}>
                    <td className="py-3 px-4">
                      <p className="font-title text-title-md text-light-on-surface">{item.name}</p>
                      <p className="text-light-secondary">{item.brand}</p>
                    </td>
                    <td className="py-3 px-3 text-center tabular-nums">UK {item.size}</td>
                    <td className="py-3 px-3 text-center tabular-nums">{item.qty}</td>
                    <td className="py-3 px-3 text-right tabular-nums">{formatINR(item.price)}</td>
                    <td className="py-3 px-4 text-right font-label text-label-md text-light-on-surface tabular-nums">
                      {formatINR(item.price * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
            <p className="font-body text-body-sm text-light-secondary max-w-sm">
              Includes 12% GST ({formatINR(gstIncluded)}). Eligible for GOODLUCK SHOEMART 30-day fit guarantee and size exchange.
            </p>
            <div className="w-full sm:w-64 flex flex-col gap-2">
              <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                <span>Express Shipping</span>
                <span className="tabular-nums text-success">
                  {order.shipping === 0 ? 'Free' : formatINR(order.shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between font-headline text-headline-md text-light-on-surface pt-2 border-t border-light-outline-variant/60">
                <span>{isPaid ? 'Total Paid' : 'Total Due'}</span>
                <span className="tabular-nums">{formatINR(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
