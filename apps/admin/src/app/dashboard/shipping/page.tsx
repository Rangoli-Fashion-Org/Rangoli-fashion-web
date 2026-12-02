'use client';

import React, { useState, useEffect } from 'react';
import { Truck, Save, CheckCircle } from 'lucide-react';
import { fetchAdminApi } from '../../../lib/api';
import { useToast } from '@/context/ToastContext';

export default function AdminShippingPage() {
  const { toast } = useToast();
  const [freeThreshold, setFreeThreshold] = useState('999');
  const [shippingFee, setShippingFee] = useState('79');
  const [estimatedDays, setEstimatedDays] = useState('3-5 business days');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchAdminApi<Record<string, string>>('/settings/admin/all').then((res) => {
      if (res.success && res.data) {
        if (res.data.free_shipping_threshold !== undefined) {
          setFreeThreshold(res.data.free_shipping_threshold);
        }
        if (res.data.standard_shipping_fee !== undefined) {
          setShippingFee(res.data.standard_shipping_fee);
        }
        if (res.data.estimated_delivery_days) {
          setEstimatedDays(res.data.estimated_delivery_days);
        }
      }
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const thresholdVal = String(Math.max(0, Number(freeThreshold) || 0));
    const feeVal = String(Math.max(0, Number(shippingFee) || 0));

    try {
      await Promise.all([
        fetchAdminApi('/settings/admin/key/free_shipping_threshold', {
          method: 'PUT',
          body: JSON.stringify({ value: thresholdVal, group: 'SHIPPING' }),
        }),
        fetchAdminApi('/settings/admin/key/standard_shipping_fee', {
          method: 'PUT',
          body: JSON.stringify({ value: feeVal, group: 'SHIPPING' }),
        }),
        fetchAdminApi('/settings/admin/key/estimated_delivery_days', {
          method: 'PUT',
          body: JSON.stringify({ value: estimatedDays, group: 'SHIPPING' }),
        }),
      ]);
      toast.success('Shipping settings updated successfully!');
    } catch {
      toast.error('Failed to update shipping settings');
    } finally {
      setIsSaving(false);
    }
  };

  const numThreshold = Math.max(0, Number(freeThreshold) || 0);
  const numFee = Math.max(0, Number(shippingFee) || 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#191714]">Shipping Configuration</h1>
        <p className="text-xs text-[#746D62] mt-0.5">
          Manage free shipping threshold, delivery charge, and fulfillment timeline
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-xl border border-[#E8DFD0] shadow-xs space-y-5 text-xs">
        <div className="bg-[#FAF6F0] p-4 rounded-lg border border-[#E8DFD0] flex items-start space-x-3">
          {numThreshold === 0 ? (
            <CheckCircle className="w-5 h-5 text-[#003D2D] shrink-0 mt-0.5" />
          ) : (
            <Truck className="w-5 h-5 text-[#003D2D] shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold text-sm text-[#003D2D]">
              {numThreshold === 0
                ? 'Complimentary Free Shipping Active'
                : `Free Shipping on Orders Above ₹${numThreshold.toLocaleString('en-IN')}`}
            </p>
            <p className="text-xs text-[#746D62] mt-1">
              {numThreshold === 0
                ? 'Storewide free shipping is active across all orders. No shipping charges are levied on customers.'
                : `Orders below ₹${numThreshold.toLocaleString('en-IN')} will be charged ₹${numFee.toLocaleString('en-IN')} for delivery at checkout.`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[#746D62] mb-1 font-medium">
              Free Shipping Threshold (₹)
            </label>
            <input
              type="number"
              min="0"
              required
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
              placeholder="e.g. 999"
              className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714]"
            />
            <p className="text-[11px] text-[#746D62] mt-1">
              Set to 0 for free shipping on all orders.
            </p>
          </div>

          <div>
            <label className="block text-[#746D62] mb-1 font-medium">
              Standard Delivery Charge (₹)
            </label>
            <input
              type="number"
              min="0"
              required
              value={shippingFee}
              onChange={(e) => setShippingFee(e.target.value)}
              placeholder="e.g. 79"
              className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714]"
            />
            <p className="text-[11px] text-[#746D62] mt-1">
              Charged when order subtotal is below the threshold.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-[#746D62] mb-1 font-medium">Standard Delivery Timeline</label>
          <input
            type="text"
            value={estimatedDays}
            onChange={(e) => setEstimatedDays(e.target.value)}
            placeholder="e.g. 3-5 business days"
            className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714]"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center space-x-2 px-8 py-3 bg-[#003D2D] hover:bg-[#0B5940] text-[#FFF8ED] rounded-lg font-semibold uppercase tracking-wider shadow-sm disabled:opacity-50"
          >
            <Save size={15} />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

