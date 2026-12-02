import React from 'react';

export default function ReturnsPolicyPage() {
  return (
    <div className="bg-[#FAF6F0] min-h-screen py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-[#191714] mb-2 text-center">
          Returns &amp; Exchanges Policy
        </h1>
        <p className="text-xs text-[#746D62] text-center mb-8">
          Last updated: November 2026
        </p>

        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-[#E8DFD0] shadow-xs text-xs sm:text-sm text-[#746D62] space-y-5 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">7-Day Returns &amp; Size Exchanges</h2>
            <p>
              At Rangoli Fashions, you may request a return or size exchange within 7 days of delivery. You can initiate a request directly through our WhatsApp support or via the Contact Us page with your Order Number.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Conditions for Return &amp; Exchange</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Items must be unworn, unwashed, unstained, and undamaged.</li>
              <li>Original price tags, spare buttons/accessories, and brand packaging must be intact.</li>
              <li>Custom-tailored, altered, or clearance-sale garments are not eligible for return unless defective.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Damaged, Defective, or Wrong Product</h2>
            <p>
              If you receive a damaged, defective, or incorrect item, please share a clear <strong>360-degree parcel opening (unboxing) video</strong> without pauses or cuts within 48 hours of delivery on WhatsApp. We will arrange a free replacement or full refund at zero extra cost to you.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Return Pickup &amp; Courier Charges</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Defective / Wrong Item:</strong> Reverse pickup is arranged free of charge by Rangoli Fashions.</li>
              <li><strong>Size Exchange / Preference Return:</strong> Reverse pickup availability depends on your PIN code. Where pickup is unavailable, customers may self-ship to our Kakkattil, Kozhikode store; standard reverse courier charges may apply and are deducted or borne as communicated during approval.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-base font-bold text-[#003D2D]">Order Cancellation &amp; Refund Process</h2>
            <p>
              Orders can be cancelled before dispatch by contacting us on WhatsApp with your Order ID. Once a returned garment is received and passes quality inspection at our store, refunds are processed within 5–7 business days to your original payment method (for COD orders, refunds are transferred via UPI or bank NEFT).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

