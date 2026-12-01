'use client';

import React, { useState, useEffect } from 'react';
import { Truck, Save, CheckCircle } from 'lucide-react';
import { fetchAdminApi } from '../../../lib/api';

export default function AdminShippingPage() {
  const [estimatedDays, setEstimatedDays] = useState('3-5 business days');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    fetchAdminApi<Record<string, string>>('/settings/admin/all').then((res) => {
      if (res.success && res.data) {
        if (res.data.estimated_delivery_days) setEstimatedDays(res.data.estimated_delivery_days);
      }
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMsg('');

    await Promise.all([
      fetchAdminApi('/settings/admin/key/free_shipping_threshold', {
        method: 'PUT',
        body: JSON.stringify({ value: '0', group: 'SHIPPING' }),
      }),
      fetchAdminApi('/settings/admin/key/standard_shipping_fee', {
        method: 'PUT',
        body: JSON.stringify({ value: '0', group: 'SHIPPING' }),
      }),
      fetchAdminApi('/settings/admin/key/estimated_delivery_days', {
        method: 'PUT',
        body: JSON.stringify({ value: estimatedDays, group: 'SHIPPING' }),
      }),
    ]);

    setStatusMsg('Shipping settings updated successfully');
    setIsSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#191714]">Shipping Configuration</h1>
        <p className="text-xs text-[#746D62] mt-0.5">Manage storewide delivery policies and standard fulfillment timeline</p>
      </div>

      {statusMsg && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-700 font-medium">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-xl border border-[#E8DFD0] shadow-xs space-y-5 text-xs">
        <div className="bg-[#FAF6F0] p-4 rounded-lg border border-[#E8DFD0] flex items-start space-x-3">
          <CheckCircle className="w-5 h-5 text-[#003D2D] shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm text-[#003D2D]">Complimentary Free Shipping Active</p>
            <p className="text-xs text-[#746D62] mt-1">
              Storewide free shipping is active across all orders. No shipping charges are levied on customers during cart or checkout.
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

