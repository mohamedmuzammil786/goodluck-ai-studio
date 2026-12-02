import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  ImagePlus,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import { STORE_VPA } from '../data/products';
import { FootwearCategory, OrderRecord, PaymentStatus, Product } from '../types/store';
import { formatINR } from '../utils/format';
import { downloadOrderInvoice, InvoiceModal } from './InvoiceModal';
import { ShoeImage } from './ShoeImage';

interface AdminViewProps {
  products: Product[];
  orders: OrderRecord[];
  adminEmail: string;
  adminName: string;
  onSignOut: () => Promise<void>;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (productId: number, updates: Partial<Product>) => void;
  onDeleteProduct: (productId: number) => void;
  onResetCatalog: () => void;
  onUpdateOrderStage: (orderId: string, stageIndex: number) => void;
  onUpdateOrderPaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => void;
  onViewOrderInTracker: (orderId: string) => void;
  onBackToShop: () => void;
}

const CATEGORIES: Exclude<FootwearCategory, 'All'>[] = [
  'Sneakers',
  'Formal',
  'Running',
  'Loafers & Boots',
];

const STOCK_OPTIONS = ['In Stock', 'Only 3 Left', 'Only 2 Left', 'Out of Stock'];

const ORDER_STAGE_LABELS = [
  'Order Confirmed',
  'Quality Inspection',
  'Dispatched via Express',
  'Delivered',
];

const ALL_UK_SIZES = [6, 7, 8, 9, 10, 11];

function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function AdminView({
  products,
  orders,
  adminEmail,
  adminName,
  onSignOut,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetCatalog,
  onUpdateOrderStage,
  onUpdateOrderPaymentStatus,
  onViewOrderInTracker,
  onBackToShop,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  const [productSearch, setProductSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStageFilter, setOrderStageFilter] = useState<string>('all');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    orders[0]?.orderId || null
  );
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  // New Product Upload Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Goodluck Heritage');
  const [category, setCategory] = useState<Exclude<FootwearCategory, 'All'>>('Sneakers');
  const [price, setPrice] = useState('5499');
  const [stock, setStock] = useState('In Stock');
  const [sizes, setSizes] = useState<number[]>([7, 8, 9, 10]);
  const [imgUrl, setImgUrl] = useState('');
  const [desc, setDesc] = useState('');
  const [upperMaterial, setUpperMaterial] = useState('Full-grain vegetable-tanned leather');
  const [soleConstruction, setSoleConstruction] = useState('Stitched natural rubber outsole');
  const [craftOrigin, setCraftOrigin] = useState('Bandra Studio Bench, Mumbai');
  const [formError, setFormError] = useState('');
  const [uploadBusy, setUploadBusy] = useState(false);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.stageIndex < 3).length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStageFilter !== 'all' && o.stageIndex !== Number(orderStageFilter)) {
        return false;
      }
      const q = orderSearch.trim().toLowerCase();
      if (!q) return true;
      const invoiceNo = (o.invoiceNumber || `INV-${o.orderId}`).toLowerCase();
      return (
        o.orderId.toLowerCase().includes(q) ||
        invoiceNo.includes(q) ||
        o.address.fullName.toLowerCase().includes(q) ||
        o.address.city.toLowerCase().includes(q)
      );
    });
  }, [orders, orderStageFilter, orderSearch]);

  const toggleSize = (s: number) => {
    setSizes((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s].sort((a, b) => a - b)
    );
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadBusy(true);
    setFormError('');
    try {
      const dataUrl = await resizeImageFile(file);
      setImgUrl(dataUrl);
    } catch {
      setFormError('Could not process selected image file. Try another image or paste a URL.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !brand.trim() || !desc.trim()) {
      setFormError('Please enter a product name, brand, and short description.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Please enter a valid price in INR.');
      return;
    }
    if (sizes.length === 0) {
      setFormError('Select at least one available UK size.');
      return;
    }

    setFormError('');
    const nextId = products.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const newProduct: Product = {
      id: nextId,
      name: name.trim(),
      brand: brand.trim(),
      category,
      price: Math.round(numericPrice),
      rating: 5.0,
      reviewCount: 1,
      sizes,
      stock,
      img: imgUrl.trim(),
      desc: desc.trim(),
      upperMaterial: upperMaterial.trim() || 'Full-grain leather upper',
      soleConstruction: soleConstruction.trim() || 'Hand-stitched outsole',
      lining: 'Breathable organic leather & cotton lining',
      craftOrigin: craftOrigin.trim() || 'Mumbai Studio',
      careNote: 'Wipe clean with a soft cloth and store away from direct heat.',
    };

    onAddProduct(newProduct);
    setName('');
    setPrice('5499');
    setImgUrl('');
    setDesc('');
    setSizes([7, 8, 9, 10]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Top Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors mb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>
          <span className="block font-label text-label-sm uppercase tracking-wider text-light-secondary">
            GOODLUCK SHOEMART Studio Operations
          </span>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-light-on-surface mt-1">
            Admin Console
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start md:self-auto">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60">
            <ShieldCheck className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            <span className="font-body text-body-sm text-light-on-surface truncate max-w-[200px]" title={adminEmail}>
              {adminName || adminEmail}
            </span>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1 pl-2 border-l border-light-outline-variant/60 font-label text-label-sm text-light-secondary hover:text-light-error transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Segmented Tab Switcher */}
          <div
            className="inline-flex items-center p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 self-start sm:self-auto"
            role="tablist"
            aria-label="Admin sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'products'}
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'products'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Products ({products.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'orders'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <Package className="w-4 h-4" aria-hidden="true" />
              <span>Orders ({orders.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Catalog Pairs
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {products.length}
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Total Orders
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {orders.length}
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Pending Dispatch
          </span>
          <p className="font-headline text-headline-lg text-warning tabular-nums mt-1">
            {pendingOrdersCount}
          </p>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
            Gross Order Value
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {formatINR(totalRevenue)}
          </p>
        </div>
      </div>

      {activeTab === 'products' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Upload New Product Form */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 sm:p-7 shadow-sm flex flex-col gap-5"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/50">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Upload New Footwear
              </h2>
              <span className="font-label text-label-sm text-light-secondary">
                Publishes Live
              </span>
            </div>

            {/* Image Upload & Preview */}
            <div className="flex flex-col gap-2.5">
              <span className="font-label text-label-md text-light-on-surface">
                Product Photography
              </span>
              <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-light-surface-container-low border border-dashed border-light-outline-variant relative flex items-center justify-center">
                {imgUrl ? (
                  <ShoeImage
                    src={imgUrl}
                    alt={name || 'Uploaded footwear preview'}
                    fallbackLabel={name || 'Preview'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center px-6 py-8">
                    <ImagePlus className="w-8 h-8 text-light-outline" aria-hidden="true" />
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Upload a product photo or paste an image URL below.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-label text-label-md text-light-on-surface cursor-pointer transition-colors whitespace-nowrap shrink-0">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>{uploadBusy ? 'Processing...' : 'Choose Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                <input
                  type="url"
                  value={imgUrl.startsWith('data:') ? '' : imgUrl}
                  onChange={(e) => setImgUrl(e.target.value)}
                  placeholder="Or paste image URL (https://...)"
                  aria-label="Product image URL"
                  className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-label-md text-light-on-surface">Product Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Regent Suede Monk Strap"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Brand</span>
                <input
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Goodluck Heritage"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Category</span>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Exclude<FootwearCategory, 'All'>)
                  }
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Price (INR ₹)</span>
                <input
                  type="number"
                  min={1}
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Stock Status</span>
                <select
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {STOCK_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* UK Sizes */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface">
                Available Sizes (UK)
              </span>
              <div className="grid grid-cols-6 gap-2">
                {ALL_UK_SIZES.map((s) => {
                  const active = sizes.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSize(s)}
                      className={`py-2 rounded-md border font-label text-label-sm transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      UK {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Description</span>
              <textarea
                rows={2}
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Hand-finished suede silhouette with contoured arch support..."
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary">Upper Material</span>
                <input
                  type="text"
                  value={upperMaterial}
                  onChange={(e) => setUpperMaterial(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-secondary">Sole Construction</span>
                <input
                  type="text"
                  value={soleConstruction}
                  onChange={(e) => setSoleConstruction(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-secondary">Studio Origin</span>
              <input
                type="text"
                value={craftOrigin}
                onChange={(e) => setCraftOrigin(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </label>

            {formError && (
              <p role="alert" className="font-body text-body-sm text-light-error">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Publish to Storefront</span>
            </button>
          </form>

          {/* Right: Live Inventory Table */}
          <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-light-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Catalog Inventory
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Edit pricing, update stock availability, or remove pairs.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" aria-hidden="true" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Filter catalog..."
                    aria-label="Filter inventory"
                    className="w-44 sm:w-52 rounded-full border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={onResetCatalog}
                  title="Restore default catalog"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center gap-3">
                <p className="font-headline text-headline-sm text-light-on-surface">
                  No footwear matches &ldquo;{productSearch}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setProductSearch('')}
                  className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant/50 bg-light-surface-container-low text-light-secondary font-label text-label-sm uppercase tracking-wider">
                      <th className="py-3 px-4">Pair</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3 text-right">Price (₹)</th>
                      <th className="py-3 px-3">Stock</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/40">
                    {filteredProducts.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-light-surface-container-low/60 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <ShoeImage
                              src={p.img}
                              alt={p.name}
                              fallbackLabel={p.name}
                              className="w-12 h-10 rounded object-cover bg-light-surface-container-low shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-title text-title-md text-light-on-surface truncate max-w-[190px]">
                                {p.name}
                              </p>
                              <p className="font-body text-body-sm text-light-secondary truncate">
                                {p.brand}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                          {p.category}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <input
                            type="number"
                            min={1}
                            aria-label={`Price for ${p.name}`}
                            value={p.price}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (Number.isFinite(val) && val > 0) {
                                onUpdateProduct(p.id, { price: Math.round(val) });
                              }
                            }}
                            className="w-24 text-right rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <select
                            aria-label={`Stock status for ${p.name}`}
                            value={p.stock}
                            onChange={(e) => onUpdateProduct(p.id, { stock: e.target.value })}
                            className={`rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1 font-label text-label-sm focus:border-light-primary focus:outline-none ${
                              p.stock === 'Out of Stock'
                                ? 'text-light-error'
                                : p.stock.startsWith('Only')
                                  ? 'text-warning'
                                  : 'text-success'
                            }`}
                          >
                            {STOCK_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            aria-label={`Remove ${p.name}`}
                            onClick={() => onDeleteProduct(p.id)}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-outline hover:text-light-error hover:bg-light-error-container/30 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Orders Management Tab */
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-light-outline-variant/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Customer Orders &amp; Fulfillment
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Update order fulfillment stages and inspect shipping manifests. Changes sync live to Order Tracking.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Order ID or customer..."
                  aria-label="Search orders"
                  className="w-48 rounded-full border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-1.5 font-body text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter orders by fulfillment stage"
                value={orderStageFilter}
                onChange={(e) => setOrderStageFilter(e.target.value)}
                className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-label text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="all">All Stages</option>
                {ORDER_STAGE_LABELS.map((label, idx) => (
                  <option key={label} value={idx}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center gap-3">
              <Package className="w-10 h-10 text-light-outline" aria-hidden="true" />
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                No orders match your filter
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Orders placed at checkout appear here immediately for dispatch management.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant/50">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.orderId;
                const pairCount = order.items.reduce((sum, i) => sum + i.qty, 0);
                const invoiceNo = order.invoiceNumber || `INV-${order.orderId}`;
                const paymentStatus: PaymentStatus =
                  order.paymentStatus ?? (order.paymentMethod === 'upi' ? 'Paid' : 'Pending');
                const payeeUpi = order.payeeUpiId || STORE_VPA;
                return (
                  <div key={order.orderId} className="p-5 sm:p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-mono-md font-semibold text-light-on-surface">
                            #{order.orderId}
                          </span>
                          <span className="text-light-outline" aria-hidden="true">·</span>
                          <span className="font-mono text-mono-md text-light-secondary">
                            {invoiceNo}
                          </span>
                          <span className="text-light-outline" aria-hidden="true">·</span>
                          <span className="font-title text-title-md text-light-on-surface">
                            {order.address.fullName}
                          </span>
                          <span className="text-light-outline" aria-hidden="true">·</span>
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {order.address.city}, {order.address.state}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-secondary tabular-nums">
                          {order.placedAt} · {pairCount} {pairCount === 1 ? 'pair' : 'pairs'} ·{' '}
                          {order.paymentMethod === 'upi' ? `Instant UPI (${payeeUpi})` : 'Cash on Delivery'}{' '}
                          · Ref {order.paymentRef}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-headline text-title-lg text-light-on-surface tabular-nums mr-1">
                          {formatINR(order.total)}
                        </span>

                        <select
                          aria-label={`Payment status for order ${order.orderId}`}
                          value={paymentStatus}
                          onChange={(e) =>
                            onUpdateOrderPaymentStatus(
                              order.orderId,
                              e.target.value as PaymentStatus
                            )
                          }
                          className={`rounded-full border px-3 py-1.5 font-label text-label-sm focus:border-light-primary focus:outline-none ${
                            paymentStatus === 'Paid'
                              ? 'border-success/40 bg-success/10 text-success'
                              : 'border-warning/40 bg-warning/10 text-warning'
                          }`}
                        >
                          <option value="Paid">Paid</option>
                          <option value="Pending">Pending</option>
                        </select>

                        <select
                          aria-label={`Fulfillment stage for order ${order.orderId}`}
                          value={order.stageIndex}
                          onChange={(e) =>
                            onUpdateOrderStage(order.orderId, Number(e.target.value))
                          }
                          className={`rounded-full border px-3.5 py-1.5 font-label text-label-sm focus:border-light-primary focus:outline-none ${
                            order.stageIndex === 3
                              ? 'border-success/40 bg-success/10 text-success'
                              : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
                          }`}
                        >
                          {ORDER_STAGE_LABELS.map((label, idx) => (
                            <option key={label} value={idx}>
                              {label}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap"
                        >
                          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Invoice</span>
                        </button>

                        <button
                          type="button"
                          aria-label={`Download invoice ${invoiceNo}`}
                          title={`Download ${invoiceNo}`}
                          onClick={() => downloadOrderInvoice(order)}
                          className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onViewOrderInTracker(order.orderId)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
                        >
                          <span>Tracker</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? 'Hide order details' : 'Show order details'}
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? null : order.orderId)
                          }
                          className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-5 pt-5 border-t border-light-outline-variant/40 grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-7 flex flex-col gap-3">
                          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                            Ordered Footwear
                          </span>
                          {order.items.map((item) => (
                            <div
                              key={`${item.id}-${item.size}`}
                              className="flex items-center gap-3 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40"
                            >
                              <ShoeImage
                                src={item.img}
                                alt={item.name}
                                fallbackLabel={item.name}
                                className="w-14 h-12 rounded object-cover bg-light-surface-container-lowest shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-title text-title-md text-light-on-surface truncate">
                                  {item.name}
                                </p>
                                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                                  UK {item.size} · Qty {item.qty} · {item.brand}
                                </p>
                              </div>
                              <span className="font-label text-label-md text-light-on-surface tabular-nums">
                                {formatINR(item.price * item.qty)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="md:col-span-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40 p-4 flex flex-col gap-2">
                          <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                            Shipping Manifest
                          </span>
                          <p className="font-title text-title-md text-light-on-surface">
                            {order.address.fullName}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {order.address.street}
                            <br />
                            {order.address.city}, {order.address.state} {order.address.pincode}
                          </p>
                          <p className="font-mono text-mono-md text-light-on-surface tabular-nums pt-1">
                            {order.address.phone} · {order.address.email}
                          </p>
                          <p className="font-body text-body-sm text-light-secondary pt-1">
                            Invoice: <span className="font-mono text-light-on-surface">{invoiceNo}</span> ·{' '}
                            <span className={paymentStatus === 'Paid' ? 'text-success font-medium' : 'text-warning font-medium'}>
                              {paymentStatus}
                            </span>
                          </p>
                          <p className="font-body text-body-sm text-light-secondary">
                            Est. Delivery: {order.estimatedDelivery}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <InvoiceModal
        order={invoiceOrder}
        viewerRole="admin"
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
}
