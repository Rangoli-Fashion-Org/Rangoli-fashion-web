'use client';

import React, { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, Truck } from 'lucide-react';

function addBusinessDays(start: Date, days: number): Date {
  const result = new Date(start);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0) added += 1; // Mon-Sat dispatch/delivery
  }
  return result;
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export const PincodeChecker: React.FC = () => {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState<{
    valid: boolean;
    message: string;
    eta?: string;
  } | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setResult({
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code.',
      });
      return;
    }

    const prefix2 = Number(cleaned.slice(0, 2));
    const isKerala = prefix2 >= 67 && prefix2 <= 69;
    const isSouthIndia = prefix2 >= 50 && prefix2 <= 69;

    const minDays = isKerala ? 2 : isSouthIndia ? 3 : 4;
    const maxDays = isKerala ? 3 : isSouthIndia ? 5 : 6;
    const now = new Date();
    const minDate = formatShortDate(addBusinessDays(now, minDays));
    const maxDate = formatShortDate(addBusinessDays(now, maxDays));

    setResult({
      valid: true,
      message: isKerala
        ? `Express Kerala delivery available to ${cleaned}`
        : `Pan-India delivery available to ${cleaned}`,
      eta: `Expected delivery by ${minDate} – ${maxDate} (${minDays}–${maxDays} business days)`,
    });
  };

  return (
    <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E6D5BE] space-y-2.5">
      <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#191714]">
        <MapPin size={14} className="text-[#003D2D]" />
        <span>Check Delivery Availability</span>
      </div>

      <form onSubmit={handleCheck} className="flex items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
            if (result) setResult(null);
          }}
          placeholder="Enter 6-digit PIN code (e.g. 673507)"
          className="flex-1 bg-white border border-[#E6D5BE] rounded-xl px-3 py-2 text-xs text-[#191714] focus:outline-none focus:border-[#003D2D]"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-[#003D2D] hover:bg-[#0B5940] text-[#FFF8ED] rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shrink-0"
        >
          Check
        </button>
      </form>

      {result && (
        <div
          className={`flex items-start space-x-2 text-xs pt-0.5 ${
            result.valid ? 'text-[#003D2D]' : 'text-red-600'
          }`}
        >
          {result.valid ? (
            <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-700" />
          ) : (
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="font-semibold">{result.message}</p>
            {result.eta && (
              <p className="text-[11px] text-[#5E574D] flex items-center gap-1">
                <Truck size={12} className="shrink-0 text-[#003D2D]" />
                <span>{result.eta}</span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
