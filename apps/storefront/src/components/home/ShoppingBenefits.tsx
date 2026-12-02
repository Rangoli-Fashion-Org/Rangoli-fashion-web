'use client';

import React, { useState, useEffect } from 'react';
import { Truck, RotateCcw, ShieldCheck, Award } from 'lucide-react';
import { fetchApi } from '../../lib/api';
import { formatINR } from '@rangoli/validation';

export const ShoppingBenefits: React.FC = () => {
  const [returnDays, setReturnDays] = useState<string>('7');
  const [freeThreshold, setFreeThreshold] = useState<number>(0);

  useEffect(() => {
    fetchApi<Record<string, string>>('/settings/public').then((res) => {
      if (res.success && res.data) {
        if (res.data.return_policy_days) {
          setReturnDays(res.data.return_policy_days);
        }
        if (res.data.free_shipping_threshold !== undefined) {
          setFreeThreshold(Math.max(0, Number(res.data.free_shipping_threshold) || 0));
        }
      }
    });
  }, []);

  const benefits = [
    {
      icon: <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[#003D2D]" />,
      title: 'Free Shipping',
      subtitle:
        freeThreshold > 0
          ? `On orders above ₹${freeThreshold.toLocaleString('en-IN')}`
          : 'On all orders',
    },
    {
      icon: <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-[#003D2D]" />,
      title: 'Easy Returns',
      subtitle: `Hassle-free ${returnDays}-day returns`,
    },
    {
      icon: <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#003D2D]" />,
      title: 'Secure Payments',
      subtitle: 'UPI, Cards & NetBanking',
    },
    {
      icon: <Award className="w-4 h-4 sm:w-5 sm:h-5 text-[#003D2D]" />,
      title: 'Authentic Products',
      subtitle: 'Handpicked & quality assured',
    },
  ];

  return (
    <section className="relative bg-gradient-to-r from-[#FFFDF9] via-[#FAF2E6] to-[#FFFDF9] border-y border-[#E5D4BC]/80 py-3.5 sm:py-5 shadow-2xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:divide-x divide-[#E5D4BC]/70">
          {benefits.map((b, idx) => (
            <div
              key={idx}
              className={`flex items-center space-x-2.5 sm:space-x-3.5 ${idx !== 0 ? 'lg:pl-6' : ''}`}
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#F4E7D3] border border-[#C9A34A]/45 flex items-center justify-center shrink-0 shadow-2xs">
                {b.icon}
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-serif text-[11px] sm:text-sm font-semibold text-[#191714] leading-snug truncate sm:whitespace-normal">
                  {b.title}
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#746D62] mt-0.5 leading-tight">
                  {b.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
