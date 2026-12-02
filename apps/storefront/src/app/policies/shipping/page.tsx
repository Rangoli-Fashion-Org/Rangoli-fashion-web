import React from 'react';

export default function ShippingPolicyPage() {
  return (
    <div className="bg-[#FAF6F0] min-h-screen py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-[#191714] mb-2 text-center">
          Shipping &amp; Delivery Information
        </h1>
        <p className="text-xs text-[#746D62] text-center mb-8">
          Last updated: November 2026
        </p>

        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-[#E8DFD0] shadow-xs text-xs sm:text-sm text-[#746D62] space-y-5 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Shipping Charges &amp; Free Delivery</h2>
            <p>
              We offer complimentary free shipping across India on orders meeting our free-shipping threshold (displayed in the top announcement bar and at checkout). Orders below the threshold carry a nominal standard delivery fee, clearly shown before payment.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Dispatch &amp; Delivery Timelines</h2>
            <p>
              All orders are packed and dispatched from our Rangoli Fashions store in Kakkattil, Kozhikode, Kerala within 24–48 business hours of order confirmation. Delivery across Kerala typically takes 2–3 business days, and 3–6 business days for the rest of India.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Cash on Delivery (COD) &amp; Online Payments</h2>
            <p>
              We accept secure online payments (UPI, Debit/Credit Cards, NetBanking via Razorpay) as well as Cash on Delivery (COD) where available. All applicable delivery charges are displayed clearly before you confirm your order.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Order Tracking</h2>
            <p>
              As soon as your shipment is packed and picked up by our courier partners, an SMS and email notification containing your live tracking reference will be dispatched.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

