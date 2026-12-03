import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CheckCircle2 } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminView } from './components/AdminView';
import { BagDrawer } from './components/BagDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CategoryGrid } from './components/CategoryGrid';
import { CheckoutView } from './components/CheckoutView';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ProductDetailView } from './components/ProductDetailView';
import { QuickViewModal } from './components/QuickViewModal';
import { INITIAL_BAG, PRODUCTS, resolveProductImage, SEEDED_ORDERS, STORE_VPA } from './data/products';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
  verifyAdminAccess,
} from './firebase';
import {
  AppView,
  BagItem,
  FootwearCategory,
  OrderRecord,
  PaymentStatus,
  PriceRangeFilter,
  Product,
} from './types/store';

const BAG_STORAGE_KEY = 'gl_shoemart_bag';
const ORDERS_STORAGE_KEY = 'gl_shoemart_orders';
const PRODUCTS_STORAGE_KEY = 'gl_shoemart_products';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checkingAdminRole, setCheckingAdminRole] = useState<boolean>(false);
  const [firestoreHasProducts, setFirestoreHasProducts] = useState<boolean | null>(null);

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(PRODUCTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((p: Product) => ({
            ...p,
            img: resolveProductImage(Number(p.id), p.img),
          }));
        }
      }
    } catch {
      // Fallback to default catalog
    }
    return PRODUCTS;
  });

  const [view, setView] = useState<AppView>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product>(() => products[0] || PRODUCTS[0]);

  const [category, setCategory] = useState<FootwearCategory>('All');
  const [brand, setBrand] = useState<string>('All');
  const [size, setSize] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isFiltering, setIsFiltering] = useState<boolean>(false);

  const [bag, setBag] = useState<BagItem[]>(() => {
    try {
      const saved = localStorage.getItem(BAG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item: BagItem) => ({
            ...item,
            img: resolveProductImage(Number(item.id), item.img),
          }));
        }
      }
    } catch {
      // Fallback to initial bag
    }
    return INITIAL_BAG;
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((ord: OrderRecord) => ({
            ...ord,
            items: Array.isArray(ord.items)
              ? ord.items.map((item) => ({
                  ...item,
                  img: resolveProductImage(Number(item.id), item.img),
                }))
              : [],
          }));
        }
      }
    } catch {
      // Fallback to seeded orders
    }
    return SEEDED_ORDERS;
  });

  const [activeOrderId, setActiveOrderId] = useState<string>(() => SEEDED_ORDERS[0].orderId);
  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const seededProductsOnceRef = useRef<boolean>(false);
  const legacyAidaProductIdsRef = useRef<number[]>([]);

  // Test Firestore connection once on boot
  useEffect(() => {
    void testConnection();
  }, []);

  // Listen to Firebase Auth state and verify admin privileges
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setCheckingAdminRole(false);
        setAuthReady(true);
        return;
      }
      setCheckingAdminRole(true);
      try {
        const authorized = await verifyAdminAccess(nextUser);
        setIsAdmin(authorized);
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingAdminRole(false);
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to public Firestore products catalog
  useEffect(() => {
    const productsPath = 'products';
    const unsubscribe = onSnapshot(
      collection(db, productsPath),
      (snapshot) => {
        if (snapshot.empty) {
          setFirestoreHasProducts(false);
          return;
        }
        setFirestoreHasProducts(true);
        const legacyIds: number[] = [];
        const remoteProducts = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Product;
          const id = Number(data.id);
          if (typeof data.img === 'string' && data.img.includes('lh3.googleusercontent.com/aida/')) {
            legacyIds.push(id);
          }
          return {
            id,
            name: data.name,
            brand: data.brand,
            category: data.category,
            price: Number(data.price),
            rating: Number(data.rating),
            reviewCount: Number(data.reviewCount),
            sizes: Array.isArray(data.sizes) ? data.sizes.map(Number) : [8, 9],
            stock: data.stock,
            img: resolveProductImage(id, data.img),
            desc: data.desc,
            upperMaterial: data.upperMaterial,
            soleConstruction: data.soleConstruction,
            lining: data.lining,
            craftOrigin: data.craftOrigin,
            careNote: data.careNote,
          } satisfies Product;
        });
        legacyAidaProductIdsRef.current = legacyIds;
        remoteProducts.sort((a, b) => {
          const aNew = a.id > 8 ? 1 : 0;
          const bNew = b.id > 8 ? 1 : 0;
          if (aNew !== bNew) return bNew - aNew;
          return aNew === 1 ? b.id - a.id : a.id - b.id;
        });
        setProducts(remoteProducts);
        setSelectedProduct((prev) => {
          const updated = remoteProducts.find((p) => p.id === prev.id);
          return updated || prev;
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, productsPath);
      }
    );
    return () => unsubscribe();
  }, []);

  // Seed default catalog or heal legacy Google AIDA image URLs in Firestore once when an authorized admin signs in
  useEffect(() => {
    if (!authReady || !user || !isAdmin || firestoreHasProducts === null || seededProductsOnceRef.current) {
      return;
    }
    if (firestoreHasProducts === false) {
      seededProductsOnceRef.current = true;
      void Promise.all(
        PRODUCTS.map((p) =>
          setDoc(doc(db, 'products', String(p.id)), {
            ...p,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((error) => {
            handleFirestoreError(error, OperationType.WRITE, `products/${p.id}`);
          })
        )
      );
      return;
    }

    const legacyIds = legacyAidaProductIdsRef.current;
    if (legacyIds.length === 0) return;

    seededProductsOnceRef.current = true;
    void Promise.all(
      PRODUCTS.filter((p) => legacyIds.includes(p.id)).map((p) =>
        updateDoc(doc(db, 'products', String(p.id)), {
          img: p.img,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Ignore if doc was intentionally deleted by admin
        })
      )
    );
  }, [authReady, user, isAdmin, firestoreHasProducts]);

  // Subscribe to Firestore orders only after auth is ready and user is signed in
  useEffect(() => {
    if (!authReady || !user) return;
    const ordersPath = 'orders';
    const ordersQuery = isAdmin
      ? collection(db, ordersPath)
      : query(collection(db, ordersPath), where('customerUid', '==', user.uid));

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const remoteOrders: OrderRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Partial<OrderRecord>;
          const orderId = data.orderId || docSnap.id;
          const paymentMethod = data.paymentMethod === 'cod' ? 'cod' : 'upi';
          const paymentStatus: PaymentStatus =
            data.paymentStatus === 'Paid' || data.paymentStatus === 'Pending'
              ? data.paymentStatus
              : paymentMethod === 'upi'
                ? 'Paid'
                : 'Pending';
          return {
            orderId,
            invoiceNumber: data.invoiceNumber || `INV-${orderId}`,
            placedAt: data.placedAt || '',
            estimatedDelivery: data.estimatedDelivery || '',
            items: Array.isArray(data.items)
              ? data.items.map((item) => ({
                  ...item,
                  img: resolveProductImage(Number(item.id), item.img),
                }))
              : [],
            subtotal: Number(data.subtotal || 0),
            shipping: Number(data.shipping || 0),
            total: Number(data.total || 0),
            paymentMethod,
            paymentStatus,
            paymentRef: data.paymentRef || '',
            ...(paymentMethod === 'upi' ? { payeeUpiId: data.payeeUpiId || STORE_VPA } : {}),
            address: data.address as OrderRecord['address'],
            stageIndex: Number(data.stageIndex || 0),
          };
        });
        setOrders((prev) => {
          const remoteIds = new Set(remoteOrders.map((o) => o.orderId));
          const localOnly = prev.filter((o) => !remoteIds.has(o.orderId));
          return [...remoteOrders, ...localOnly];
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );
    return () => unsubscribe();
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  };

  const handleGoogleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out');
  };

  const brandOptions = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.brand)));
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (brand !== 'All' && p.brand !== brand) return false;
      if (size !== 'All' && !p.sizes.includes(Number(size))) return false;
      if (priceRange === 'under-4500' && p.price >= 4500) return false;
      if (priceRange === '4500-7000' && (p.price < 4500 || p.price > 7000)) return false;
      if (priceRange === 'above-7000' && p.price <= 7000) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.brand.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, category, brand, size, priceRange, searchQuery]);

  const triggerLoadingPulse = () => {
    setIsFiltering(true);
    window.setTimeout(() => setIsFiltering(false), 180);
  };

  const scrollToSection = (sectionId: string) => {
    if (view !== 'home') {
      setView('home');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuickCategory = (cat: FootwearCategory) => {
    setCategory(cat);
    scrollToSection('shop');
  };

  const handleResetFilters = () => {
    setCategory('All');
    setBrand('All');
    setSize('All');
    setPriceRange('All');
    setSearchQuery('');
  };

  const handleAddToBag = (product: Product, chosenSize = 9, qty = 1) => {
    if (product.stock === 'Out of Stock') return;
    setBag((prev) => {
      const idx = prev.findIndex((i) => i.id === product.id && i.size === chosenSize);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          size: chosenSize,
          qty,
          img: product.img,
        },
      ];
    });
    showToast(`${product.name} (UK ${chosenSize}) added`);
  };

  const handleBuyNow = (product: Product, chosenSize: number, qty: number) => {
    if (product.stock === 'Out of Stock') return;
    handleAddToBag(product, chosenSize, qty);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setBag((prev) => {
      const next = [...prev];
      const updated = next[index].qty + delta;
      if (updated <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...next[index], qty: updated };
      }
      return next;
    });
  };

  const handleRemoveItem = (index: number) => {
    setBag((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setActiveOrderId(order.orderId);
    setBag([]);
    setView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Order #${order.orderId} confirmed`);

    if (user && user.emailVerified) {
      const orderPath = `orders/${order.orderId}`;
      void setDoc(doc(db, 'orders', order.orderId), {
        ...order,
        customerUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, orderPath);
      });
    }
  };

  // Admin Handlers (secured via Firestore rules & verified admin session)
  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    showToast(`${newProduct.name} published to catalog`);

    const productPath = `products/${newProduct.id}`;
    void setDoc(doc(db, 'products', String(newProduct.id)), {
      ...newProduct,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch((error) => {
      handleFirestoreError(error, OperationType.CREATE, productPath);
    });
  };

  const handleUpdateProduct = (productId: number, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
    setSelectedProduct((prev) =>
      prev.id === productId ? { ...prev, ...updates } : prev
    );

    const productPath = `products/${productId}`;
    void updateDoc(doc(db, 'products', String(productId)), {
      ...updates,
      updatedAt: serverTimestamp(),
    }).catch((error) => {
      handleFirestoreError(error, OperationType.UPDATE, productPath);
    });
  };

  const handleDeleteProduct = (productId: number) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    if (target) showToast(`${target.name} removed from catalog`);

    const productPath = `products/${productId}`;
    void deleteDoc(doc(db, 'products', String(productId))).catch((error) => {
      handleFirestoreError(error, OperationType.DELETE, productPath);
    });
  };

  const handleResetCatalog = () => {
    setProducts(PRODUCTS);
    setBrand('All');
    showToast('Default footwear catalog restored');

    void (async () => {
      const defaultIds = new Set(PRODUCTS.map((p) => p.id));
      for (const existingItem of products) {
        if (!defaultIds.has(existingItem.id)) {
          try {
            await deleteDoc(doc(db, 'products', String(existingItem.id)));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `products/${existingItem.id}`);
          }
        }
      }
      for (const p of PRODUCTS) {
        try {
          await setDoc(doc(db, 'products', String(p.id)), {
            ...p,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `products/${p.id}`);
        }
      }
    })();
  };

  const handleUpdateOrderStage = (orderId: string, stageIndex: number) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, stageIndex } : ord))
    );
    showToast(`Order #${orderId} status updated`);

    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;
    void updateDoc(doc(db, 'orders', orderId), {
      stageIndex,
      estimatedDelivery: targetOrder.estimatedDelivery,
      updatedAt: serverTimestamp(),
    }).catch(() => {
      // Seeded or local-only guest order not yet stored in Firestore
    });
  };

  const handleUpdateOrderPaymentStatus = (orderId: string, paymentStatus: PaymentStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, paymentStatus } : ord))
    );
    showToast(`Order #${orderId} marked ${paymentStatus}`);

    void updateDoc(doc(db, 'orders', orderId), {
      paymentStatus,
      updatedAt: serverTimestamp(),
    }).catch(() => {
      // Seeded or local-only guest order not yet stored in Firestore
    });
  };

  const handleFocusSearch = () => {
    scrollToSection('shop');
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 280);
  };

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        bagCount={bagCount}
        currentView={view}
        onNavigateSection={scrollToSection}
        onNavigateView={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenBag={() => setBagOpen(true)}
        onFocusSearch={handleFocusSearch}
      />

      <main className="flex-1">
        {view === 'home' && (
          <>
            <Hero
              onExploreCollection={() => scrollToSection('shop')}
              onQuickCategory={handleQuickCategory}
            />
            <CategoryGrid onSelectCategory={handleQuickCategory} />
            <CatalogSection
              products={filteredProducts}
              totalProductsCount={products.length}
              brandOptions={brandOptions}
              category={category}
              brand={brand}
              size={size}
              priceRange={priceRange}
              searchQuery={searchQuery}
              isFiltering={isFiltering}
              searchInputRef={searchInputRef}
              onCategoryChange={(cat) => setCategory(cat)}
              onBrandChange={(b) => {
                setBrand(b);
                triggerLoadingPulse();
              }}
              onSizeChange={(s) => {
                setSize(s);
                triggerLoadingPulse();
              }}
              onPriceChange={(p) => {
                setPriceRange(p);
                triggerLoadingPulse();
              }}
              onSearchChange={setSearchQuery}
              onResetFilters={handleResetFilters}
              onQuickView={(product) => setQuickViewProduct(product)}
              onOpenProductPage={(product) => {
                setSelectedProduct(product);
                setView('product');
              }}
              onAddToBag={(product, s) => handleAddToBag(product, s, 1)}
            />
            <AboutSection />
            <ContactSection />
          </>
        )}

        {view === 'product' && (
          <ProductDetailView
            product={selectedProduct}
            allProducts={products}
            onBackToShop={() => scrollToSection('shop')}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            onSelectProduct={(product) => setSelectedProduct(product)}
          />
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={bag}
            onBackToShop={() => scrollToSection('shop')}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {view === 'tracking' && (
          <OrderTrackingView
            orders={orders}
            activeOrderId={activeOrderId}
            onSelectOrderId={(id) => setActiveOrderId(id)}
            onBackToShop={() => scrollToSection('shop')}
          />
        )}

        {view === 'admin' &&
          (!authReady || checkingAdminRole || !user || !isAdmin ? (
            <AdminAuthGate
              user={user}
              authReady={authReady}
              isAuthorized={isAdmin}
              checkingRole={checkingAdminRole}
              onSignIn={handleGoogleSignIn}
              onSignOut={handleSignOut}
              onBackToShop={() => scrollToSection('shop')}
            />
          ) : (
            <AdminView
              products={products}
              orders={orders}
              adminEmail={user.email || ''}
              adminName={user.displayName || ''}
              onSignOut={handleSignOut}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onResetCatalog={handleResetCatalog}
              onUpdateOrderStage={handleUpdateOrderStage}
              onUpdateOrderPaymentStatus={handleUpdateOrderPaymentStatus}
              onViewOrderInTracker={(orderId) => {
                setActiveOrderId(orderId);
                setView('tracking');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBackToShop={() => scrollToSection('shop')}
            />
          ))}
      </main>

      <Footer
        onNavigateSection={scrollToSection}
        onNavigateView={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onFilterCategory={handleQuickCategory}
      />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={(product, chosenSize) => handleAddToBag(product, chosenSize, 1)}
        onOpenFullPage={(product) => {
          setSelectedProduct(product);
          setView('product');
        }}
      />

      <BagDrawer
        open={bagOpen}
        items={bag}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setBagOpen(false);
          setView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-light-primary text-light-on-primary shadow-lg font-label text-label-md flex items-center gap-2"
        >
          <CheckCircle2 className="w-[18px] h-[18px] text-light-secondary-container" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
