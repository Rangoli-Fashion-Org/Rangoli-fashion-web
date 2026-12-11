'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Tag } from 'lucide-react';

const BUDGET_TIERS = [
  {
    label: 'Under ₹699',
    subtitle: 'Everyday Cotton Tops & Short Kurtis',
    href: '/shop?maxPrice=699',
    badge: 'Value Picks',
  },
  {
    label: 'Under ₹999',
    subtitle: 'Daily Wear Kurti Sets & Co-ords',
    href: '/shop?maxPrice=999',
    badge: 'Most Popular',
  },
  {
    label: 'Under ₹1,499',
    subtitle: 'Festive & Embroidered Kurti Sets',
    href: '/shop?maxPrice=1499',
    badge: 'Premium Edit',
  },
];

export const ShopByBudget: React.FC = () => {
  return (
    <section className="py-7 sm:py-10 bg-gradient-to-b from-[#F7EDE0] to-[#FFFDF9] border-t border-[#E8DFD0]/70">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-5 sm:mb-7 space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#7A520C]">
            <Tag size={12} className="text-[#C9A34A]" />
            <span>Shop by Budget</span>
          </span>
          <h2 className="font-serif text-xl sm:text-2xl md:text-3xl text-[#191714] font-medium tracking-tight">
            Affordable Fashion for Every Wardrobe
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
          {BUDGET_TIERS.map((tier) => (
            <Link
              key={tier.href}
              href={tier.href}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#003D2D] via-[#003023] to-[#002219] border border-[#C9A34A]/45 hover:border-[#E5C158] p-5 sm:p-6 text-[#FFF8ED] shadow-md hover:shadow-xl transition-all duration-300 flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="inline-block text-[10px] uppercase tracking-widest font-semibold text-[#E5C158]">
                  {tier.badge}
                </span>
                <div className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  {tier.label}
                </div>
                <p className="text-xs text-[#F5EBDD]/80">{tier.subtitle}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#C9A34A]/20 border border-[#C9A34A]/50 flex items-center justify-center text-[#E5C158] group-hover:bg-[#C9A34A] group-hover:text-[#00271D] transition-all shrink-0 ml-3">
                <ArrowRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
