'use client';

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ShoppingCategories } from './components/ShoppingCategories';
import { FeaturedCollection } from './components/FeaturedCollection';
import { BrandStory } from './components/BrandStory';
import { ProductCatalog } from './components/ProductCatalog';
import { CustomizationStudio } from './components/CustomizationStudio';
import { ContactSection } from './components/ContactSection';
import { CollaborationSection } from './components/CollaborationSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { EnquirySuccessModal } from './components/EnquirySuccessModal';
import { CheckoutModal } from './components/CheckoutModal';
import { PolicyModal } from './components/PolicyModal';
import { AdminPortal } from './components/AdminPortal';
import { CollectedWorks } from './components/CollectedWorks';
import { LikedWorks } from './components/LikedWorks';
import { AnswerSection } from './components/AnswerSection';
import { CustomerReviews } from './components/CustomerReviews';

import { products as defaultProducts } from './data/products';
import { siteConfig as defaultSiteConfig } from './data/siteConfig';
import { 
  Product, 
  ProductCategory, 
  CartItem, 
  CustomEnquiryForm, 
  ActiveTab, 
  ProductColor 
} from './types';
import { Edit3, ArrowLeft, LockKeyhole, LogOut, X } from 'lucide-react';

interface AppProps {
  initialTab?: ActiveTab;
}

export const App: React.FC<AppProps> = ({ initialTab = 'home' }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Live editable Site Config with LocalStorage persistence
  const [siteData, setSiteData] = useState(defaultSiteConfig);

  // Live editable Products with LocalStorage persistence
  const [productList, setProductList] = useState<Product[]>(defaultProducts);

  const [likedIds, setLikedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedSite = localStorage.getItem('ppb_custom_site_config');
      const savedProducts = localStorage.getItem('ppb_custom_products');
      const savedLiked = localStorage.getItem('ppb_liked_works');

      if (savedSite) setSiteData(JSON.parse(savedSite));
      if (savedProducts) setProductList(JSON.parse(savedProducts));
      if (savedLiked) setLikedIds(JSON.parse(savedLiked));
    } catch (error) {
      console.warn('LocalStorage error:', error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem('ppb_liked_works', JSON.stringify(likedIds));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [isHydrated, likedIds]);

  const handleToggleLiked = (productId: string) => {
    setLikedIds((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId]
    );
  };

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [adminLoginConfigured, setAdminLoginConfigured] = useState<boolean | null>(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  useEffect(() => {
    fetch('/api/catalogue')
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((state: { site: typeof defaultSiteConfig; products: Product[] }) => {
        setSiteData(state.site);
        setProductList(state.products);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const checkAdmin = () => {
      const params = new URLSearchParams(window.location.search);
      const isQueryAdmin = params.get('admin') === 'true' || params.get('mode') === 'admin';
      const isHashAdmin = window.location.hash.toLowerCase() === '#admin';

      if (isQueryAdmin || isHashAdmin) {
        setIsAdminMode(true);
        fetch('/api/admin/auth')
          .then((response) => response.json())
          .then((status: { configured: boolean; authenticated: boolean }) => {
            setAdminLoginConfigured(status.configured);
            setIsAdminAuthenticated(status.authenticated);
            setIsAdminLoginOpen(!status.authenticated);
            if (status.authenticated && params.get('open') === 'true') setIsAdminOpen(true);
          })
          .catch(() => {
            setAdminLoginError('Admin authentication is unavailable.');
            setIsAdminLoginOpen(true);
          });
      } else {
        setIsAdminMode(false);
        setIsAdminAuthenticated(false);
      }
    };

    checkAdmin();
    window.addEventListener('popstate', checkAdmin);
    window.addEventListener('hashchange', checkAdmin);
    return () => {
      window.removeEventListener('popstate', checkAdmin);
      window.removeEventListener('hashchange', checkAdmin);
    };
  }, []);

  // Cart State with LocalStorage persistence
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('ppb_boutique_cart');
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch (error) {
      console.warn('LocalStorage error:', error);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem('ppb_boutique_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [isHydrated, cart]);

  const handleSaveSiteData = async (newData: any) => {
    setSiteData(newData);
  };

  const handleSaveProductList = async (newProducts: Product[]) => {
    setProductList(newProducts);
  };

  const handleSaveAll = async (newSiteData: any, newProducts: Product[]) => {
    const response = await fetch('/api/admin/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', site: newSiteData, products: newProducts }),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({ error: 'Save failed.' }));
      throw new Error(payload.error || 'Save failed.');
    }
    const state = await response.json();
    setSiteData(state.site);
    setProductList(state.products);
  };

  const handleResetToDefaults = async () => {
    if (!confirm('Reset all boutique info and products to the original defaults? A revision will be kept for restoration.')) return;
    const response = await fetch('/api/admin/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset' }),
    });
    if (!response.ok) throw new Error('Reset failed.');
    const state = await response.json();
    setSiteData(state.site);
    setProductList(state.products);
  };

  const handleAdminLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAdminLoginError('');
    const response = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: adminLoginConfigured ? 'login' : 'setup',
        password: adminPassword,
      }),
    });
    const payload = await response.json().catch(() => ({ error: 'Authentication failed.' }));
    if (!response.ok) {
      setAdminLoginError(payload.error || 'Authentication failed.');
      return;
    }
    setIsAdminAuthenticated(true);
    setAdminLoginConfigured(true);
    setAdminPassword('');
    setIsAdminLoginOpen(false);
    setIsAdminOpen(true);
  };

  const handleAdminLogout = async () => {
    await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => undefined);
    setIsAdminAuthenticated(false);
    setIsAdminOpen(false);
  };

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [policyType, setPolicyType] = useState<'privacy' | 'terms' | 'bespoke' | null>(null);

  // Enquiry Success
  const [enquirySuccessData, setEnquirySuccessData] = useState<CustomEnquiryForm | null>(null);
  const [enquiryReference, setEnquiryReference] = useState('');

  // Catalogue filters when navigating from other sections
  const [catalogueTypeFilter, setCatalogueTypeFilter] = useState<'all' | 'ready-made' | 'customized'>('all');
  const [preselectedStudioCat, setPreselectedStudioCat] = useState<ProductCategory | undefined>(undefined);

  // Navigation handlers
  const handleExploreReadyMade = () => {
    setCatalogueTypeFilter('ready-made');
    setActiveTab('catalogue');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreCustomized = () => {
    setCatalogueTypeFilter('customized');
    setActiveTab('custom-studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart operations
  const handleAddToCart = (
    product: Product,
    selectedSize: string,
    selectedColor?: ProductColor,
    monogramText?: string,
    customNotes?: string
  ) => {
    const colorKey = selectedColor ? selectedColor.name : 'default';
    const monoKey = monogramText || '';
    const noteKey = customNotes || '';
    const cartItemId = `${product.id}-${selectedSize}-${colorKey}-${monoKey}-${noteKey}`;

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === cartItemId);
      if (existing) {
        return prevCart.map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [
          ...prevCart,
          {
            id: cartItemId,
            product,
            quantity: 1,
            selectedSize,
            selectedColor: selectedColor || product.colors[0],
            monogramText,
            customNotes,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, quantity: newQty } : item
      )
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const handleOrderCompleted = () => {
    setCart([]);
  };

  // Bespoke Enquiry submission
  const handleSubmitEnquiry = (enquiry: CustomEnquiryForm) => {
    const refCode = `PPB-ATELIER-${Math.floor(10000 + Math.random() * 90000)}`;
    setEnquiryReference(refCode);
    setEnquirySuccessData(enquiry);
    fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...enquiry, reference: refCode }),
    }).catch(() => undefined);
  };

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const homeCollectedWorks = [
    ...productList
      .filter((product) => product.isSoldOut && !product.isFeatured)
      .slice(0, 6),
    ...productList.filter(
      (product) =>
        product.name === 'Cream Floral Printed Straight Kurta Set' ||
        product.name === 'Pearl and Tassel Bridal Bangles'
    ),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory-200 text-forest font-sans selection:bg-gold-200 selection:text-forest-900 relative">
      
      {/* OWNER ONLY: Visual Editor Control Bar (Only visible via secret admin link) */}
      {isAdminMode && isAdminAuthenticated && (
        <div className="fixed bottom-6 left-6 z-40 print:hidden animate-fade-in">
          <div className="bg-forest-950/95 backdrop-blur-md text-ivory-100 p-2 rounded-2xl shadow-2xl border border-gold-400 flex items-center gap-2">
            <button
              onClick={handleAdminLogout}
              className="p-2 text-ivory-300 hover:text-gold-300 transition-colors"
              title="Log out of owner mode"
              aria-label="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsAdminOpen(true)}
              className="bg-gold-500 hover:bg-gold-600 text-forest-950 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-sm transition-all"
              title="Open Visual Editor"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Owner Mode: Edit Details</span>
            </button>

            <button
              onClick={() => {
                window.location.href = window.location.origin + window.location.pathname;
              }}
              className="text-[11px] text-ivory-300 hover:text-red-400 px-2 py-1 transition-colors"
              title="Exit Owner Mode and see the customer view"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={totalCartCount}
        likedCount={likedIds.length}
        openCart={() => setIsCartOpen(true)}
        openSearch={() => setIsSearchOpen(true)}
      />

      {/* Main Content Area depending on Active Tab */}
      <main className="flex-1">
        {activeTab !== 'home' && (
          <div className="sticky top-[96px] z-30 h-0">
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  window.history.pushState({}, '', '/');
                  setActiveTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="absolute left-4 top-4 sm:left-6 sm:top-5 flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-white text-forest-800 shadow-md hover:border-gold-400 hover:text-gold-600"
              aria-label="Go back"
              title="Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>
        )}
        {activeTab === 'home' && (
          <>
            {/* 1. Hero Section */}
            <HeroSection
              onExploreReadyMade={handleExploreReadyMade}
              onCreateYourOwn={handleExploreCustomized}
            />

            {/* 2. Shopping Categories (Ready-Made vs Customized Cards) */}
            <ShoppingCategories
              onExploreReadyMade={handleExploreReadyMade}
              onExploreCustomized={handleExploreCustomized}
            />

            {/* 3. Featured Collection Grid */}
            <FeaturedCollection
              products={productList}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onAddToCart={(p, size) => handleAddToCart(p, size)}
              onNavigateToCatalogue={() => {
                setCatalogueTypeFilter('all');
                setActiveTab('catalogue');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToStudio={() => {
                setActiveTab('custom-studio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            <CustomerReviews />

            <CollectedWorks
              products={homeCollectedWorks}
              likedIds={likedIds}
              onToggleLiked={handleToggleLiked}
              onSelectProduct={(product) => setSelectedProduct(product)}
              onNavigateToCatalogue={() => {
                setCatalogueTypeFilter('all');
                setActiveTab('catalogue');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <AnswerSection />
            <CollaborationSection />
          </>
        )}

        {activeTab === 'catalogue' && (
          <ProductCatalog
            products={productList}
            initialTypeFilter={catalogueTypeFilter}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onAddToCart={(p, size) => handleAddToCart(p, size)}
            onNavigateToStudio={() => {
              setActiveTab('custom-studio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'liked' && (
          <LikedWorks
            products={productList.filter((product) => likedIds.includes(product.id))}
            onToggleLiked={handleToggleLiked}
            onSelectProduct={(product) => setSelectedProduct(product)}
            onExploreCollectedWorks={() => {
              window.history.pushState({}, '', '/');
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'custom-studio' && (
          <CustomizationStudio
            onSubmitEnquiry={handleSubmitEnquiry}
            preselectedCategory={preselectedStudioCat}
          />
        )}

        {activeTab === 'about' && (
          <div className="py-12">
            <BrandStory />
            <ContactSection />
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="py-8">
            <ContactSection />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        setActiveTab={setActiveTab}
        onOpenPrivacyPolicy={() => setPolicyType('privacy')}
        onOpenTerms={() => setPolicyType('terms')}
        onOpenBespokePolicy={() => setPolicyType('bespoke')}
      />

      {isAdminLoginOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAdminLogin}
            className="relative w-full max-w-md rounded-2xl border border-gold-400/40 bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setIsAdminLoginOpen(false)}
              className="absolute right-4 top-4 p-1 text-forest-500 hover:text-forest-900"
              aria-label="Close owner login"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold-300 bg-gold-50 text-gold-600">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <h2 className="text-center font-serif text-2xl text-forest-900">
              {adminLoginConfigured ? 'Owner Login' : 'Create Owner Password'}
            </h2>
            <p className="mt-2 text-center text-xs leading-relaxed text-forest-600">
              {adminLoginConfigured
                ? 'Enter your secure owner password.'
                : 'Set a password with at least 12 characters for the first owner login.'}
            </p>
            <input
              type="password"
              value={adminPassword}
              onChange={(event) => setAdminPassword(event.target.value)}
              autoComplete={adminLoginConfigured ? 'current-password' : 'new-password'}
              className="mt-5 w-full rounded-lg border border-sand bg-ivory-100 px-4 py-3 text-sm text-forest-900 focus:border-gold-500 focus:outline-none"
              placeholder={adminLoginConfigured ? 'Owner password' : 'Create owner password'}
              required
              minLength={adminLoginConfigured ? 1 : 12}
            />
            {adminLoginError && (
              <p className="mt-3 text-xs text-red-600">{adminLoginError}</p>
            )}
            <button
              type="submit"
              className="mt-5 w-full rounded-lg bg-forest-900 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory-100"
            >
              {adminLoginConfigured ? 'Unlock Owner Mode' : 'Set Password & Unlock'}
            </button>
          </form>
        </div>
      )}

      {/* --- Modals & Drawers --- */}

      {/* Live Admin / Boutique Editor Portal */}
      <AdminPortal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        siteData={siteData}
        onSaveSiteData={handleSaveSiteData}
        productList={productList}
        onSaveProductList={handleSaveProductList}
        onResetToDefaults={handleResetToDefaults}
        onSaveState={handleSaveAll}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenCustomStudio={(cat) => {
          setSelectedProduct(null);
          setPreselectedStudioCat(cat);
          setActiveTab('custom-studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Shopping Bag Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Quick Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={productList}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* Custom Enquiry Success Modal */}
      <EnquirySuccessModal
        isOpen={!!enquirySuccessData}
        onClose={() => setEnquirySuccessData(null)}
        enquiryData={enquirySuccessData}
        orderReference={enquiryReference}
      />

      {/* Concierge Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cart}
        onOrderCompleted={handleOrderCompleted}
      />

      {/* Legal & Policy Modals */}
      <PolicyModal
        type={policyType}
        onClose={() => setPolicyType(null)}
      />

    </div>
  );
};
