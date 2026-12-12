'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  Tag,
  ChevronRight,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { fetchApi } from '../../lib/api';
import { formatINR } from '@rangoli/validation';
import { getOptimizedImageUrl } from '../../lib/image';

const SHOP_CATEGORIES = [
  {
    label: 'Premium Kurti Sets',
    href: '/shop?category=premium-kurti-set',
    slug: 'premium-kurti-set',
    description: 'Festive & occasion-ready sets',
  },
  {
    label: 'Cotton Kurti Sets',
    href: '/shop?category=cotton-kurti-set',
    slug: 'cotton-kurti-set',
    description: 'Breathable everyday elegance',
  },
  {
    label: 'Co-ord Sets',
    href: '/shop?category=cord-set',
    slug: 'cord-set',
    description: 'Effortless matching ensembles',
  },
  {
    label: 'Short Kurtis',
    href: '/shop?category=short-top',
    slug: 'short-top',
    description: 'Chic casual & contemporary cuts',
  },
  {
    label: 'Long Kurtis',
    href: '/shop?category=long-top',
    slug: 'long-top',
    description: 'Graceful flared & straight silhouettes',
  },
  {
    label: 'Crop Tops',
    href: '/shop?category=crop-top',
    slug: 'crop-top',
    description: 'Modern fusion & statement tops',
  },
] as const;

function SearchParamsTracker({
  onParamsChange,
}: {
  onParamsChange: (params: { filter: string; category: string }) => void;
}) {
  const searchParams = useSearchParams();
  const filter = searchParams.get('filter') || '';
  const category = searchParams.get('category') || '';

  useEffect(() => {
    onParamsChange({ filter, category });
  }, [filter, category, onParamsChange]);

  return null;
}

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openDrawer } = useCart();
  const { wishlistIds } = useWishlist();
  const { user } = useAuth();

  const [activeParams, setActiveParams] = useState({ filter: '', category: '' });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileShopOpen, setIsMobileShopOpen] = useState(false);
  const [isShopMenuOpen, setIsShopMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [announcement, setAnnouncement] = useState('Free Shipping');

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const shopMenuRef = useRef<HTMLDivElement>(null);
  const shopTriggerRef = useRef<HTMLButtonElement>(null);
  const shopCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleParamsChange = useCallback(
    (params: { filter: string; category: string }) => {
      setActiveParams((prev) =>
        prev.filter === params.filter && prev.category === params.category ? prev : params
      );
    },
    []
  );

  // Track sticky scroll state
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route / query navigation
  useEffect(() => {
    setIsShopMenuOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname, activeParams.filter, activeParams.category]);

  // Fetch store settings for dynamic announcement & shipping threshold
  useEffect(() => {
    fetchApi<Record<string, string>>('/settings/public').then((res) => {
      if (res.success && res.data) {
        const threshold = Number(res.data.free_shipping_threshold || 0);
        const rawText = (res.data.announcement_bar_text || '').trim();

        if (threshold > 0) {
          const formattedThreshold = threshold.toLocaleString('en-IN');
          if (rawText.includes('{threshold}')) {
            setAnnouncement(rawText.replace(/\{threshold\}/g, formattedThreshold));
          } else if (!rawText || /^free shipping$/i.test(rawText)) {
            setAnnouncement(`Free Shipping on orders above ₹${formattedThreshold}`);
          } else {
            setAnnouncement(rawText);
          }
        } else {
          setAnnouncement(rawText ? rawText.replace(/\{threshold\}/g, '0') : 'Free Shipping');
        }
      }
    });
  }, []);

  // Live Search Debounce
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      setHasSearched(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      fetchApi<any>(`/products?search=${encodeURIComponent(searchQuery.trim())}&limit=6`).then((res) => {
        if (res.success && res.data) {
          const items = Array.isArray(res.data) ? res.data : res.data.data;
          setSearchResults(Array.isArray(items) ? items : []);
        } else {
          setSearchResults([]);
        }
        setIsSearching(false);
        setHasSearched(true);
      });
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close search on escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setSearchQuery('');
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    if (isSearchOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
      searchInputRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchOpen]);

  // Close Shop mega menu on escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsShopMenuOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        shopMenuRef.current &&
        !shopMenuRef.current.contains(target) &&
        shopTriggerRef.current &&
        !shopTriggerRef.current.contains(target)
      ) {
        setIsShopMenuOpen(false);
      }
    };

    if (isShopMenuOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isShopMenuOpen]);

  // Cleanup hover timer on unmount
  useEffect(() => {
    return () => {
      if (shopCloseTimerRef.current) {
        clearTimeout(shopCloseTimerRef.current);
      }
    };
  }, []);

  const openShopMenu = () => {
    if (shopCloseTimerRef.current) {
      clearTimeout(shopCloseTimerRef.current);
      shopCloseTimerRef.current = null;
    }
    setIsSearchOpen(false);
    setIsShopMenuOpen(true);
  };

  const scheduleCloseShopMenu = () => {
    if (shopCloseTimerRef.current) {
      clearTimeout(shopCloseTimerRef.current);
    }
    shopCloseTimerRef.current = setTimeout(() => {
      setIsShopMenuOpen(false);
    }, 150);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSelectProduct = (slug: string) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    router.push(`/products/${slug}`);
  };

  const trendingTags = [
    'Premium Kurti Set',
    'Cotton Kurti Set',
    'Co-ord Sets',
    'Short Kurtis',
    'Long Kurtis',
    'Crop Tops',
  ];

  // Active page detection
  const isHomeActive = pathname === '/';
  const isNewArrivalsActive =
    pathname === '/shop' && activeParams.filter === 'new_arrivals' && !activeParams.category;
  const isBestSellersActive =
    pathname === '/shop' && activeParams.filter === 'best_sellers' && !activeParams.category;
  const isShopActive =
    (pathname === '/shop' && !isNewArrivalsActive && !isBestSellersActive) ||
    pathname.startsWith('/products/');
  const isAboutActive = pathname === '/about';
  const isContactActive = pathname === '/contact';
  const isAllProductsActive =
    pathname === '/shop' && !activeParams.category && !activeParams.filter;

  // Auto-open mobile Shop accordion if currently viewing a Shop category
  useEffect(() => {
    if (isMobileMenuOpen && isShopActive) {
      setIsMobileShopOpen(true);
    }
  }, [isMobileMenuOpen, isShopActive]);

  const navItemClass = (active: boolean) =>
    `relative py-1.5 text-[13px] xl:text-[13.5px] tracking-wide whitespace-nowrap transition-colors duration-200 flex items-center gap-1 ${
      active
        ? 'text-[#DFC37A] font-semibold'
        : 'text-[#FFF8ED]/90 hover:text-[#DFC37A] font-medium'
    }`;

  const activeBar = (active: boolean) => (
    <span
      aria-hidden="true"
      className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#C9A34A] transition-all duration-200 origin-center ${
        active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
      }`}
    />
  );

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-shadow duration-300 ${
        isScrolled ? 'shadow-[0_8px_30px_rgba(0,25,18,0.28)]' : 'shadow-md'
      }`}
    >
      <Suspense fallback={null}>
        <SearchParamsTracker onParamsChange={handleParamsChange} />
      </Suspense>

      {/* Top Luxury Announcement Bar */}
      <div className="bg-[#00271D] text-[#FAF6F0] py-1.5 sm:py-2 px-3 sm:px-4 text-xs font-medium tracking-wide border-b border-[#0B5940]/80">
        <div className="max-w-7xl mx-auto flex items-center justify-center sm:justify-between">
          <div className="flex items-center justify-center sm:justify-start text-[10px] sm:text-xs text-center sm:text-left leading-tight">
            <span className="font-light line-clamp-1">{announcement}</span>
          </div>
          <div className="hidden sm:flex items-center space-x-6 text-[11px] text-[#FAF6F0]/80 shrink-0">
            <span className="flex items-center space-x-1">
              <ShieldCheck size={12} className="text-[#C9A34A] shrink-0" />
              <span>Quality Fashion • Since 2013</span>
            </span>
            <span className="h-3 w-px bg-[#0B5940]" />
            <span>Hassle-Free Returns</span>
            <span className="h-3 w-px bg-[#0B5940]" />
            <span>Secure UPI &amp; Cards</span>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <nav
        aria-label="Main navigation"
        className={`relative text-white px-3 sm:px-4 lg:px-8 py-2 sm:py-2.5 border-b transition-colors duration-300 ${
          isScrolled
            ? 'bg-[#003D2D] backdrop-blur-lg border-[#C9A34A]/25'
            : 'bg-[#003D2D]/95 backdrop-blur-md border-[#0B5940]/60'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <div className="flex items-center lg:hidden shrink-0 z-10">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 text-[#F5EBDD] hover:text-[#C9A34A] focus:outline-none rounded-lg hover:bg-white/5 transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          {/* Mobile Centered Logo */}
          <div className="lg:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-auto z-10">
            <Link href="/" className="flex items-center group">
              <div className="relative h-11 w-40 xs:w-44 flex items-center justify-center">
                <Image
                  src="/brand/company-logo.png"
                  alt="Rangoli Fashions"
                  fill
                  priority
                  className="object-contain object-center group-hover:brightness-110 transition-all drop-shadow-sm scale-125"
                />
              </div>
            </Link>
          </div>

          {/* Desktop Official Logo - Left Aligned */}
          <Link href="/" className="hidden lg:flex items-center group py-0.5 shrink-0">
            <div className="relative h-14 w-48 xl:h-[64px] xl:w-56 flex items-center -my-2">
              <Image
                src="/brand/company-logo.png"
                alt="Rangoli Fashions"
                fill
                priority
                className="object-contain object-left group-hover:brightness-110 transition-all drop-shadow-sm scale-110 origin-left"
              />
            </div>
          </Link>

          {/* Desktop Single-Line Navigation Links */}
          <div className="hidden lg:flex items-center justify-center flex-nowrap gap-6 xl:gap-8">
            <Link href="/" className={navItemClass(isHomeActive)}>
              <span>Home</span>
              {activeBar(isHomeActive)}
            </Link>

            <Link href="/shop?filter=new_arrivals" className={navItemClass(isNewArrivalsActive)}>
              <span>New Arrivals</span>
              {activeBar(isNewArrivalsActive)}
            </Link>

            {/* Shop Mega Menu Trigger */}
            <div
              className="relative flex items-center"
              onMouseEnter={openShopMenu}
              onMouseLeave={scheduleCloseShopMenu}
            >
              <button
                ref={shopTriggerRef}
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setIsShopMenuOpen((prev) => !prev);
                }}
                aria-expanded={isShopMenuOpen}
                aria-haspopup="true"
                className={`${navItemClass(isShopActive || isShopMenuOpen)} cursor-pointer focus:outline-none`}
              >
                <span>Shop</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${
                    isShopMenuOpen ? 'rotate-180 text-[#DFC37A]' : 'text-[#FFF8ED]/70'
                  }`}
                />
                {activeBar(isShopActive || isShopMenuOpen)}
              </button>
            </div>

            <Link href="/shop?filter=best_sellers" className={navItemClass(isBestSellersActive)}>
              <span>Best Sellers</span>
              {activeBar(isBestSellersActive)}
            </Link>

            <Link href="/about" className={navItemClass(isAboutActive)}>
              <span>About Us</span>
              {activeBar(isAboutActive)}
            </Link>

            <Link href="/contact" className={navItemClass(isContactActive)}>
              <span>Contact</span>
              {activeBar(isContactActive)}
            </Link>
          </div>

          {/* Right Action Icons (Visually Separated from Navigation Links) */}
          <div className="flex items-center shrink-0 z-10 lg:pl-4 lg:border-l lg:border-[#0B5940]/70">
            <div className="flex items-center space-x-1 sm:space-x-2.5 text-[#FFF8ED]">
              {/* Search Trigger */}
              <button
                type="button"
                onClick={() => {
                  setIsShopMenuOpen(false);
                  setIsSearchOpen(!isSearchOpen);
                }}
                className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                  isSearchOpen
                    ? 'bg-white/15 text-[#DFC37A]'
                    : 'hover:bg-white/10 hover:text-[#C9A34A]'
                }`}
                aria-label="Search catalog"
              >
                <Search size={18} className="sm:w-[19px] sm:h-[19px]" />
              </button>

              {/* Account Icon */}
              <Link
                href={user ? '/account' : '/account/login'}
                className="hidden sm:inline-flex p-1.5 sm:p-2 rounded-full hover:bg-white/10 hover:text-[#C9A34A] transition-colors"
                aria-label="Customer account"
              >
                <User size={18} className="sm:w-[19px] sm:h-[19px]" />
              </Link>

              {/* Wishlist Icon */}
              <Link
                href="/account#wishlist"
                className="p-1.5 sm:p-2 rounded-full hover:bg-white/10 hover:text-[#C9A34A] transition-colors relative"
                aria-label="Wishlist"
              >
                <Heart size={18} className="sm:w-[19px] sm:h-[19px]" />
                {wishlistIds.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-[#C9A34A] text-[#002D21] text-[9px] sm:text-[10px] font-bold rounded-full h-3.5 w-3.5 sm:h-4 sm:w-4 flex items-center justify-center shadow-xs">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              {/* Shopping Cart Button */}
              <button
                type="button"
                onClick={openDrawer}
                className="p-1.5 sm:p-2 rounded-full hover:bg-white/10 hover:text-[#C9A34A] transition-colors relative flex items-center"
                aria-label="Shopping bag"
              >
                <ShoppingBag size={18} className="sm:w-[19px] sm:h-[19px]" />
                <span className="ml-1 sm:ml-1.5 bg-[#C9A34A] text-[#002D21] text-[10px] sm:text-[11px] font-bold rounded-full h-4 min-w-[16px] px-1 sm:px-1.5 flex items-center justify-center shadow-xs">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Shop Mega Menu */}
        {isShopMenuOpen && (
          <div
            ref={shopMenuRef}
            onMouseEnter={openShopMenu}
            onMouseLeave={scheduleCloseShopMenu}
            className="hidden lg:block absolute left-0 right-0 top-full pt-2 px-4 lg:px-8 z-50"
          >
            <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-[0_24px_60px_rgba(0,25,18,0.28)] border border-[#C9A34A]/35 overflow-hidden ring-1 ring-black/5">
              <div className="grid grid-cols-12">
                {/* Categories Grid */}
                <div className="col-span-8 p-6 bg-[#FAF6F0]/60">
                  <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#E8DFD0]">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A7424]">
                        Curated Collections
                      </span>
                      <h3 className="font-serif text-lg font-medium text-[#191714] mt-0.5">
                        Shop by Category
                      </h3>
                    </div>
                    <Link
                      href="/shop"
                      onClick={() => setIsShopMenuOpen(false)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                        isAllProductsActive
                          ? 'text-[#9A7424]'
                          : 'text-[#003D2D] hover:text-[#9A7424]'
                      }`}
                    >
                      <span>View All Products</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {SHOP_CATEGORIES.map((category) => {
                      const isCatActive =
                        pathname === '/shop' && activeParams.category === category.slug;

                      return (
                        <Link
                          key={category.slug}
                          href={category.href}
                          onClick={() => setIsShopMenuOpen(false)}
                          className={`group flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 ${
                            isCatActive
                              ? 'bg-[#003D2D] text-[#FFF8ED] border-[#003D2D] shadow-sm'
                              : 'bg-white text-[#191714] border-[#E8DFD0]/90 hover:border-[#C9A34A] hover:bg-[#FFFBF4] hover:shadow-xs'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p
                              className={`text-sm font-medium transition-colors ${
                                isCatActive
                                  ? 'text-[#DFC37A] font-semibold'
                                  : 'text-[#191714] group-hover:text-[#003D2D]'
                              }`}
                            >
                              {category.label}
                            </p>
                            <p
                              className={`text-[11px] mt-0.5 truncate ${
                                isCatActive ? 'text-[#F5EBDD]/80' : 'text-[#746D62]'
                              }`}
                            >
                              {category.description}
                            </p>
                          </div>
                          <ChevronRight
                            size={15}
                            className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                              isCatActive
                                ? 'text-[#DFC37A]'
                                : 'text-[#A49B8D] group-hover:text-[#003D2D]'
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Curated Brand Highlight Panel */}
                <div className="col-span-4 bg-gradient-to-br from-[#003D2D] via-[#003124] to-[#002319] p-6 text-[#FFF8ED] flex flex-col justify-between relative overflow-hidden">
                  <div className="relative z-10 space-y-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/10 border border-[#C9A34A]/35 text-[10px] font-semibold uppercase tracking-widest text-[#DFC37A]">
                      <span>Since 2013</span>
                    </span>
                    <h4 className="font-serif text-xl font-medium leading-snug text-[#FFF8ED]">
                      Timeless Ethnic &amp; Everyday Wear
                    </h4>
                    <p className="text-xs text-[#F5EBDD]/75 leading-relaxed">
                      Explore handpicked fabrics, breathable cottons, and festive silhouettes crafted for effortless grace.
                    </p>
                  </div>

                  <div className="relative z-10 pt-5 space-y-2.5">
                    <Link
                      href="/shop"
                      onClick={() => setIsShopMenuOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#C9A34A] hover:bg-[#DFC37A] text-[#00271D] text-xs font-bold tracking-wide transition-colors shadow-sm"
                    >
                      <span>View All Products</span>
                      <ArrowRight size={14} />
                    </Link>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-[#F5EBDD]/80">
                      <Link
                        href="/shop?filter=new_arrivals"
                        onClick={() => setIsShopMenuOpen(false)}
                        className="hover:text-[#DFC37A] transition-colors"
                      >
                        New Arrivals →
                      </Link>
                      <Link
                        href="/shop?filter=best_sellers"
                        onClick={() => setIsShopMenuOpen(false)}
                        className="hover:text-[#DFC37A] transition-colors"
                      >
                        Best Sellers →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Search - Overlay (Zero Navbar Expansion, Zero Mobile Zoom) */}
        {isSearchOpen && (
          <div ref={searchContainerRef}>
            {/* Mobile Header Overlay */}
            <div className="absolute inset-0 bg-[#003D2D] z-50 px-2.5 sm:px-4 flex items-center lg:hidden">
              <form onSubmit={handleSearchSubmit} className="relative flex-1 flex items-center">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search kurti sets, co-ords, crop tops..."
                  className="w-full pl-9 pr-10 py-2 bg-[#FAF6F0] rounded-full text-[16px] text-[#191714] placeholder-[#746D62] placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-[#C9A34A] shadow-md border border-[#C9A34A]/30"
                />
                <Search
                  size={15}
                  className="absolute left-3 text-[#746D62] pointer-events-none"
                />
                <div className="absolute right-2.5 flex items-center space-x-1">
                  {isSearching && (
                    <Loader2 size={13} className="text-[#C9A34A] animate-spin" />
                  )}
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="p-1 rounded-full text-[#746D62] hover:text-[#191714]"
                      aria-label="Clear query"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </form>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  setIsSearchOpen(false);
                }}
                className="ml-2 px-2.5 py-1 text-xs font-semibold text-[#DFC37A] hover:text-white shrink-0"
              >
                Cancel
              </button>
            </div>

            {/* Desktop Floating Search Bar */}
            <div className="hidden lg:block absolute left-1/2 -translate-x-1/2 top-full mt-2 w-full max-w-2xl px-4 z-50">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search kurti sets, co-ords, short kurtis, long kurtis, crop tops..."
                  className="w-full pl-11 pr-14 py-3 bg-[#FAF6F0] rounded-full text-xs text-[#191714] placeholder-[#746D62] focus:outline-none focus:ring-2 focus:ring-[#C9A34A] shadow-2xl border-2 border-[#C9A34A]/40"
                />
                <Search
                  size={16}
                  className="absolute left-4 text-[#746D62] pointer-events-none"
                />
                <div className="absolute right-3 flex items-center space-x-1.5">
                  {isSearching && (
                    <Loader2 size={15} className="text-[#C9A34A] animate-spin" />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setIsSearchOpen(false);
                    }}
                    className="w-7 h-7 rounded-full bg-[#EFE7D8] hover:bg-[#003D2D] text-[#554E43] hover:text-[#FFF8ED] flex items-center justify-center transition-colors"
                    aria-label="Close search"
                  >
                    <X size={14} />
                  </button>
                </div>
              </form>
            </div>

            {/* Live Dropdown Results */}
            <div className="absolute left-0 right-0 top-full mt-0 lg:mt-16 lg:left-1/2 lg:-translate-x-1/2 lg:w-full lg:max-w-2xl bg-white lg:rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.35)] border-t-2 lg:border-2 border-[#C9A34A]/40 overflow-hidden z-50 divide-y divide-[#F0E6D8] ring-1 ring-black/10">
              {searchResults.length > 0 && (
                <div className="bg-white">
                  <div className="px-4 py-2.5 bg-[#F7F2E7] border-b border-[#E8DFD0] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#191714]">
                      Found {searchResults.length} creations for &quot;{searchQuery}&quot;
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit()}
                      className="text-[#003D2D] hover:underline font-bold text-[11px] flex items-center space-x-0.5"
                    >
                      <span>View All in Store</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#F0E6D8] bg-white">
                    {searchResults.map((product) => {
                      const primaryImg =
                        product.images?.find((img: any) => img.isPrimary) ||
                        product.images?.[0];
                      const imgUrl = getOptimizedImageUrl(primaryImg?.url, {
                        width: 150,
                        quality: 'auto:good',
                      });
                      const displayPrice = product.salePrice || product.regularPrice;
                      const hasDiscount =
                        product.salePrice &&
                        product.salePrice < product.regularPrice;

                      return (
                        <div
                          key={product.id}
                          onClick={() => handleSelectProduct(product.slug)}
                          className="flex items-center space-x-3.5 p-3.5 bg-white hover:bg-[#FAF6F0] cursor-pointer transition-colors group"
                        >
                          <div className="relative w-12 h-16 sm:w-14 sm:h-18 rounded-lg overflow-hidden bg-[#F5EBDD] shrink-0 border border-[#E8DFD0]">
                            <Image
                              src={imgUrl}
                              alt={product.name}
                              fill
                              className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-serif text-xs sm:text-sm font-medium text-[#191714] group-hover:text-[#003D2D] truncate transition-colors">
                              {product.name}
                            </h4>
                            {product.category?.name && (
                              <span className="inline-block text-[10px] uppercase tracking-wider text-[#746D62] mt-0.5">
                                {product.category.name}
                              </span>
                            )}
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="font-bold text-xs sm:text-sm text-[#003D2D]">
                                {formatINR(displayPrice)}
                              </span>
                              {hasDiscount && (
                                <>
                                  <span className="text-[11px] text-[#A49B8D] line-through">
                                    {formatINR(product.regularPrice)}
                                  </span>
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#FAF3E5] text-[#7A520C] border border-[#C9A34A]/40">
                                    {product.discountPercentage ||
                                      Math.round(
                                        ((product.regularPrice - product.salePrice) /
                                          product.regularPrice) *
                                          100
                                      )}
                                    % OFF
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <ArrowRight
                            size={14}
                            className="text-[#A49B8D] group-hover:text-[#003D2D] group-hover:translate-x-1 transition-all shrink-0"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-3 bg-[#F7F2E7] text-center border-t border-[#E8DFD0]">
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit()}
                      className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#003D2D] hover:text-[#0A5640] transition-colors"
                    >
                      <span>Explore all matching collections in store</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              )}

              {hasSearched && !isSearching && searchResults.length === 0 && (
                <div className="p-6 text-center space-y-3 bg-white">
                  <p className="font-serif text-sm font-semibold text-[#191714]">
                    No creations found for &quot;{searchQuery}&quot;
                  </p>
                  <p className="text-xs text-[#746D62]">
                    Try checking your spelling or explore our popular categories below:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                    {trendingTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSearchQuery(tag)}
                        className="px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#003D2D] text-[#191714] hover:text-[#FFF8ED] border border-[#E8DFD0] text-[11px] font-medium transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!searchQuery.trim() && (
                <div className="p-5 space-y-3 bg-white">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A520C]">
                    <span>Popular &amp; Trending Searches</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {trendingTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSearchQuery(tag)}
                        className="px-3 py-1.5 rounded-full bg-[#FAF6F0] hover:bg-[#003D2D] text-[#191714] hover:text-[#FFF8ED] border border-[#E8DFD0] text-xs font-medium transition-colors flex items-center space-x-1"
                      >
                        <Tag size={11} className="text-[#C9A34A]" />
                        <span>{tag}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Drawer Menu with Expandable Shop Categories */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative bg-[#002D21] w-4/5 max-w-sm h-full shadow-2xl z-10 flex flex-col justify-between py-6 px-6 text-[#FFF8ED] overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#0B5940]">
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="relative h-12 w-40 flex items-center"
                >
                  <Image
                    src="/brand/company-logo.png"
                    alt="Rangoli Fashions"
                    fill
                    className="object-contain object-left scale-110 origin-left"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-[#C9A34A] hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                  aria-label="Close navigation menu"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="flex flex-col space-y-1 pt-5">
                {/* Home */}
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-serif tracking-wide py-2.5 px-2 rounded-lg flex items-center justify-between transition-colors ${
                    isHomeActive
                      ? 'text-[#DFC37A] bg-white/5 font-semibold'
                      : 'text-[#FFF8ED] hover:text-[#DFC37A]'
                  }`}
                >
                  <span>Home</span>
                  <ArrowRight size={14} className="text-[#C9A34A]/70" />
                </Link>

                {/* New Arrivals */}
                <Link
                  href="/shop?filter=new_arrivals"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-serif tracking-wide py-2.5 px-2 rounded-lg flex items-center justify-between transition-colors ${
                    isNewArrivalsActive
                      ? 'text-[#DFC37A] bg-white/5 font-semibold'
                      : 'text-[#FFF8ED] hover:text-[#DFC37A]'
                  }`}
                >
                  <span>New Arrivals</span>
                  <ArrowRight size={14} className="text-[#C9A34A]/70" />
                </Link>

                {/* Expandable Shop Accordion */}
                <div className="py-0.5">
                  <button
                    type="button"
                    onClick={() => setIsMobileShopOpen((prev) => !prev)}
                    aria-expanded={isMobileShopOpen}
                    className={`w-full text-base font-serif tracking-wide py-2.5 px-2 rounded-lg flex items-center justify-between transition-colors ${
                      isShopActive
                        ? 'text-[#DFC37A] bg-white/5 font-semibold'
                        : 'text-[#FFF8ED] hover:text-[#DFC37A]'
                    }`}
                  >
                    <span>Shop</span>
                    <ChevronDown
                      size={17}
                      className={`text-[#C9A34A] transition-transform duration-200 ${
                        isMobileShopOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isMobileShopOpen ? 'max-h-[420px] opacity-100 mt-1' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="ml-3 pl-3.5 border-l border-[#C9A34A]/40 flex flex-col space-y-1 py-1">
                      {SHOP_CATEGORIES.map((category) => {
                        const isCatActive =
                          pathname === '/shop' && activeParams.category === category.slug;

                        return (
                          <Link
                            key={category.slug}
                            href={category.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`text-sm py-2 px-2 rounded-md flex items-center justify-between transition-colors ${
                              isCatActive
                                ? 'text-[#DFC37A] bg-white/5 font-semibold'
                                : 'text-[#F5EBDD]/85 hover:text-[#DFC37A]'
                            }`}
                          >
                            <span>{category.label}</span>
                            <ChevronRight size={13} className="text-[#C9A34A]/60" />
                          </Link>
                        );
                      })}

                      <Link
                        href="/shop"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`text-sm py-2 px-2 mt-1 rounded-md flex items-center justify-between font-semibold border-t border-[#0B5940]/80 pt-2.5 transition-colors ${
                          isAllProductsActive
                            ? 'text-[#DFC37A]'
                            : 'text-[#C9A34A] hover:text-[#DFC37A]'
                        }`}
                      >
                        <span>View All Products</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Best Sellers */}
                <Link
                  href="/shop?filter=best_sellers"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-serif tracking-wide py-2.5 px-2 rounded-lg flex items-center justify-between transition-colors ${
                    isBestSellersActive
                      ? 'text-[#DFC37A] bg-white/5 font-semibold'
                      : 'text-[#FFF8ED] hover:text-[#DFC37A]'
                  }`}
                >
                  <span>Best Sellers</span>
                  <ArrowRight size={14} className="text-[#C9A34A]/70" />
                </Link>

                {/* About Us */}
                <Link
                  href="/about"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-serif tracking-wide py-2.5 px-2 rounded-lg flex items-center justify-between transition-colors ${
                    isAboutActive
                      ? 'text-[#DFC37A] bg-white/5 font-semibold'
                      : 'text-[#FFF8ED] hover:text-[#DFC37A]'
                  }`}
                >
                  <span>About Us</span>
                  <ArrowRight size={14} className="text-[#C9A34A]/70" />
                </Link>

                {/* Contact */}
                <Link
                  href="/contact"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`text-base font-serif tracking-wide py-2.5 px-2 rounded-lg flex items-center justify-between transition-colors ${
                    isContactActive
                      ? 'text-[#DFC37A] bg-white/5 font-semibold'
                      : 'text-[#FFF8ED] hover:text-[#DFC37A]'
                  }`}
                >
                  <span>Contact</span>
                  <ArrowRight size={14} className="text-[#C9A34A]/70" />
                </Link>
              </div>
            </div>

            <div className="pt-5 mt-6 border-t border-[#0B5940] space-y-3">
              <Link
                href={user ? '/account' : '/account/login'}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center space-x-2.5 text-sm text-[#FFF8ED] hover:text-[#C9A34A] py-1"
              >
                <User size={18} />
                <span>{user ? `My Account (${user.fullName || 'User'})` : 'Sign In / Register'}</span>
              </Link>
              <Link
                href="/account#wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center space-x-2.5 text-sm text-[#FFF8ED] hover:text-[#C9A34A] py-1"
              >
                <Heart size={18} />
                <span>My Wishlist ({wishlistIds.length})</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
