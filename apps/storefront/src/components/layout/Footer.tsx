'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Instagram,
  Facebook,
  Youtube,
  Phone,
  ChevronDown,
  ArrowRight,
  Mail,
} from 'lucide-react';
import { fetchApi } from '../../lib/api';

/**
 * Footer link column.
 * Mobile (< md): collapsible accordion with a rotating chevron arrow.
 * Tablet/Desktop (>= md): always expanded, chevron hidden.
 */
const FooterColumn: React.FC<{
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}> = ({ title, isOpen, onToggle, children }) => (
  <div className="border-b border-[#0B5940] md:border-b-0 md:space-y-4">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full flex items-center justify-between py-4 md:py-0 md:pb-2 md:border-b md:border-[#0B5940] md:cursor-default text-left"
    >
      <h4 className="font-serif text-sm font-semibold text-[#E5C158] tracking-widest uppercase">
        {title}
      </h4>
      <ChevronDown
        size={18}
        className={`md:hidden text-[#C9A34A] shrink-0 transition-transform duration-300 ${
          isOpen ? 'rotate-180' : ''
        }`}
      />
    </button>
    <div
      className={`overflow-hidden transition-all duration-300 md:max-h-none md:opacity-100 ${
        isOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0'
      } md:pb-0`}
    >
      {children}
    </div>
  </div>
);

export const Footer: React.FC = () => {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});
  const [whatsappUrl, setWhatsappUrl] = useState<string>('');
  const [storeLocation, setStoreLocation] = useState<string>('Kakkattil, Kozhikode, Kerala');
  const [subEmail, setSubEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [subMsg, setSubMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim()) return;
    setSubStatus('loading');
    setSubMsg('');
    const res = await fetchApi<{ message?: string }>('/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email: subEmail.trim() }),
    });
    if (res.success) {
      setSubStatus('success');
      setSubMsg(res.message || 'Subscribed!');
      setSubEmail('');
    } else {
      setSubStatus('error');
      setSubMsg(res.message || 'Please enter a valid email.');
    }
  };

  const toggle = (key: string) => setOpenSection((prev) => (prev === key ? null : key));

  useEffect(() => {
    fetchApi<any[]>('/settings/social-links').then((res) => {
      if (res.success && Array.isArray(res.data)) {
        const map: Record<string, string> = {};
        for (const item of res.data) {
          if (item.platform && item.url) {
            map[item.platform.toLowerCase()] = item.url;
          }
        }
        setSocialLinks(map);
      }
    });

    fetchApi<any>('/settings/contact-info').then((res) => {
      if (res.success && res.data) {
        const rawWhatsapp = res.data.whatsapp || res.data.phone || '';
        const digits = rawWhatsapp.replace(/\D/g, '');
        if (digits) {
          const formatted = digits.length === 10 ? `91${digits}` : digits;
          setWhatsappUrl(`https://wa.me/${formatted}`);
        }
        if (res.data.city && res.data.state) {
          setStoreLocation(`${res.data.city}, ${res.data.state}`);
        }
      }
    });
  }, []);

  const instagramHref = socialLinks.instagram || 'https://instagram.com';
  const facebookHref = socialLinks.facebook || 'https://facebook.com';
  const youtubeHref = socialLinks.youtube || 'https://youtube.com';
  const whatsappHref = socialLinks.whatsapp || whatsappUrl;

  return (
    <footer className="bg-[#00271D] text-[#F5EBDD] border-t border-[#0B5940]">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-0 md:gap-10 lg:gap-12">
          {/* Brand Identity & Story */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-5 pb-6 md:pb-0 border-b border-[#0B5940] md:border-b-0">
            <Link href="/" className="inline-flex items-center">
              <div className="relative h-12 w-48">
                <Image
                  src="/brand/company-logo.png"
                  alt="Rangoli Fashions"
                  fill
                  className="object-contain object-left"
                />
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-[#F5EBDD]/80 leading-relaxed max-w-sm font-light">
              Quality fabrics, contemporary ethnic designs, and affordable fashion since 2013 — proudly serving you from {storeLocation}.
            </p>

            <div className="flex items-center space-x-3 pt-2">
              <a
                href={instagramHref}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#003D2D] border border-[#0B5940] flex items-center justify-center text-[#C9A34A] hover:bg-[#C9A34A] hover:text-[#002D21] transition-all hover:scale-105 shadow-xs"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href={facebookHref}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#003D2D] border border-[#0B5940] flex items-center justify-center text-[#C9A34A] hover:bg-[#C9A34A] hover:text-[#002D21] transition-all hover:scale-105 shadow-xs"
                aria-label="Facebook"
              >
                <Facebook size={16} />
              </a>
              <a
                href={youtubeHref}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#003D2D] border border-[#0B5940] flex items-center justify-center text-[#C9A34A] hover:bg-[#C9A34A] hover:text-[#002D21] transition-all hover:scale-105 shadow-xs"
                aria-label="YouTube"
              >
                <Youtube size={16} />
              </a>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-[#003D2D] border border-[#0B5940] flex items-center justify-center text-[#C9A34A] hover:bg-[#C9A34A] hover:text-[#002D21] transition-all hover:scale-105 shadow-xs"
                  aria-label="WhatsApp Support"
                >
                  <Phone size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Curated Categories */}
          <FooterColumn title="Collections" isOpen={openSection === 'collections'} onToggle={() => toggle('collections')}>
            <ul className="space-y-3 md:space-y-2.5 text-[13px] md:text-xs text-[#F5EBDD]/80">
              <li>
                <Link href="/shop?filter=new_arrivals" className="hover:text-[#E5C158] transition-colors">New Arrivals</Link>
              </li>
              <li>
                <Link href="/shop?category=premium-kurti-set" className="hover:text-[#E5C158] transition-colors">Premium Kurti Sets</Link>
              </li>
              <li>
                <Link href="/shop?category=cotton-kurti-set" className="hover:text-[#E5C158] transition-colors">Cotton Kurti Sets</Link>
              </li>
              <li>
                <Link href="/shop?category=cord-set" className="hover:text-[#E5C158] transition-colors">Co-ord Sets</Link>
              </li>
              <li>
                <Link href="/shop?category=short-top" className="hover:text-[#E5C158] transition-colors">Short Kurtis</Link>
              </li>
              <li>
                <Link href="/shop?category=long-top" className="hover:text-[#E5C158] transition-colors">Long Kurtis</Link>
              </li>
              <li>
                <Link href="/shop?category=crop-top" className="hover:text-[#E5C158] transition-colors">Tops &amp; Crop Tops</Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#E5C158] transition-colors font-medium text-[#C9A34A]">View All Styles →</Link>
              </li>
            </ul>
          </FooterColumn>

          {/* Customer Care / Concierge */}
          <FooterColumn title="Concierge" isOpen={openSection === 'concierge'} onToggle={() => toggle('concierge')}>
            <ul className="space-y-3 md:space-y-2.5 text-[13px] md:text-xs text-[#F5EBDD]/80">
              <li>
                <Link href="/track-order" className="hover:text-[#E5C158] transition-colors">Track Your Order</Link>
              </li>
              <li>
                <Link href="/policies/returns" className="hover:text-[#E5C158] transition-colors">Returns &amp; Exchanges</Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="hover:text-[#E5C158] transition-colors">Shipping &amp; Delivery</Link>
              </li>
              <li>
                <Link href="/contact#faq" className="hover:text-[#E5C158] transition-colors">Frequently Asked Questions</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#E5C158] transition-colors">Contact Support</Link>
              </li>
            </ul>
          </FooterColumn>

          {/* House of Rangoli */}
          <FooterColumn title="About Rangoli" isOpen={openSection === 'about'} onToggle={() => toggle('about')}>
            <ul className="space-y-3 md:space-y-2.5 text-[13px] md:text-xs text-[#F5EBDD]/80">
              <li>
                <Link href="/about" className="hover:text-[#E5C158] transition-colors">Our Story &amp; Heritage</Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-[#E5C158] transition-colors">Privacy Policy</Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-[#E5C158] transition-colors">Terms of Service</Link>
              </li>
            </ul>

            {/* Compact Marketing Email Signup */}
            <div className="pt-4">
              <p className="text-[11px] uppercase tracking-wider text-[#E5C158] font-medium mb-2">
                Updates &amp; Offers
              </p>
              <form
                onSubmit={handleSubscribe}
                className="flex items-center bg-[#003527] border border-[#0B5940] focus-within:border-[#C9A34A] rounded-full p-1 transition-colors"
              >
                <Mail size={13} className="ml-2.5 text-[#C9A34A] shrink-0" />
                <input
                  type="email"
                  required
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for updates and offers"
                  className="flex-1 min-w-0 bg-transparent px-2 py-1 text-xs text-[#FFF8ED] placeholder:text-[#F5EBDD]/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={subStatus === 'loading'}
                  aria-label="Subscribe"
                  className="px-3 py-1 rounded-full bg-[#C9A34A] hover:bg-[#DFC37A] text-[#00271D] text-[11px] font-semibold transition-colors flex items-center gap-1 shrink-0 disabled:opacity-60"
                >
                  <span>{subStatus === 'loading' ? '...' : 'Join'}</span>
                  <ArrowRight size={11} />
                </button>
              </form>
              {subMsg && (
                <p
                  className={`mt-1.5 text-[11px] ${
                    subStatus === 'success' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {subMsg}
                </p>
              )}
            </div>
          </FooterColumn>
        </div>
      </div>

      {/* Bottom Legal & Attribution Ribbon */}
      <div className="border-t border-[#0B5940]/70 bg-[#001F17] py-5 sm:py-6 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center text-center text-[11px] sm:text-xs text-[#F5EBDD]/70 gap-1.5">
          <p className="leading-relaxed">
            © 2026 Rangoli Fashions. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
