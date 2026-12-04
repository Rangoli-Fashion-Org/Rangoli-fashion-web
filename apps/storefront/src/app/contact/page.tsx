'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Mail, Phone, MapPin, Clock, MessageSquare, Send } from 'lucide-react';
import { fetchApi } from '../../lib/api';

interface ContactInfo {
  storeName?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  businessHours?: string;
}

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const { data: contact = null } = useQuery<ContactInfo | null>({
    queryKey: ['settings', 'contact-info'],
    queryFn: async () => {
      const res = await fetchApi<ContactInfo>('/settings/contact-info');
      return res.success && res.data ? res.data : null;
    },
  });

  const formattedAddress = contact
    ? [contact.address, contact.city, contact.state, contact.postalCode, contact.country || 'India']
        .filter(Boolean)
        .join(', ')
    : 'Kakkattil, Kozhikode, Kerala, 673507, India';

  const displayPhone = contact?.phone || '+91 9526665005';
  const displayWhatsapp = contact?.whatsapp || displayPhone;
  const displayEmail = contact?.email || 'Rangolifashions.in@gmail.com';
  const displayHours = contact?.businessHours || 'Mon - Sat: 10:00 AM - 8:00 PM IST';

  const whatsappDigits = displayWhatsapp.replace(/\D/g, '');
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits}`
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchApi('/settings/contact-inquiry', {
      method: 'POST',
      body: JSON.stringify({ name, email, subject, message }),
    });
    setSent(true);
  };

  return (
    <div className="bg-[#FAF6F0] min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[#C9A34A]">
            We&apos;re Here To Assist You
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-[#191714]">
            Contact Rangoli Fashions
          </h1>
          <p className="text-xs sm:text-sm text-[#746D62] max-w-lg mx-auto">
            Have questions regarding sizing, customizations, bulk orders or delivery? Reach out to our dedicated concierge.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Store Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-6 rounded-xl border border-[#E8DFD0] shadow-xs flex items-start space-x-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF8ED] border border-[#C9A34A]/50 flex items-center justify-center shrink-0 text-[#003D2D]">
                <MapPin size={20} />
              </div>
              <div className="text-xs space-y-1">
                <h3 className="font-serif text-sm font-semibold text-[#191714]">Store Address</h3>
                <p className="text-[#746D62] leading-relaxed">{formattedAddress}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E8DFD0] shadow-xs flex items-start space-x-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF8ED] border border-[#C9A34A]/50 flex items-center justify-center shrink-0 text-[#003D2D]">
                <Phone size={20} />
              </div>
              <div className="text-xs space-y-1">
                <h3 className="font-serif text-sm font-semibold text-[#191714]">Phone &amp; WhatsApp Support</h3>
                <p className="text-[#746D62]">
                  <a href={`tel:${displayPhone.replace(/\s+/g, '')}`} className="hover:text-[#003D2D] transition-colors">
                    {displayPhone}
                  </a>
                </p>
                {whatsappHref && (
                  <p className="text-[#746D62] text-[11px]">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#003D2D] font-medium hover:underline"
                    >
                      Chat on WhatsApp ({displayWhatsapp}) →
                    </a>
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E8DFD0] shadow-xs flex items-start space-x-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF8ED] border border-[#C9A34A]/50 flex items-center justify-center shrink-0 text-[#003D2D]">
                <Mail size={20} />
              </div>
              <div className="text-xs space-y-1">
                <h3 className="font-serif text-sm font-semibold text-[#191714]">Email Support</h3>
                <p className="text-[#746D62]">
                  <a href={`mailto:${displayEmail}`} className="hover:text-[#003D2D] transition-colors">
                    {displayEmail}
                  </a>
                </p>
                <p className="text-[#746D62] text-[11px]">We respond to all inquiries within 24 hours</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-[#E8DFD0] shadow-xs flex items-start space-x-4">
              <div className="w-10 h-10 rounded-full bg-[#FFF8ED] border border-[#C9A34A]/50 flex items-center justify-center shrink-0 text-[#003D2D]">
                <Clock size={20} />
              </div>
              <div className="text-xs space-y-1">
                <h3 className="font-serif text-sm font-semibold text-[#191714]">Business Hours</h3>
                <p className="text-[#746D62]">{displayHours}</p>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white p-8 sm:p-10 rounded-xl border border-[#E8DFD0] shadow-md">
              <h2 className="font-serif text-xl font-semibold text-[#191714] mb-2">
                Send Us a Message
              </h2>
              <p className="text-xs text-[#746D62] mb-6">
                Fill out the form below and our customer experience team will get back to you promptly.
              </p>

              {sent ? (
                <div className="p-6 bg-[#FFF8ED] border border-[#C9A34A] rounded-xl text-center space-y-2">
                  <h3 className="font-serif text-lg font-bold text-[#003D2D]">Message Received</h3>
                  <p className="text-xs text-[#746D62]">
                    Thank you, {name}! Our team has received your inquiry and will reach out to you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#746D62] mb-1 font-medium">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714] focus:outline-none focus:border-[#003D2D]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#746D62] mb-1 font-medium">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714] focus:outline-none focus:border-[#003D2D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#746D62] mb-1 font-medium">Subject *</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Order inquiry, Sizing question"
                      className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714] focus:outline-none focus:border-[#003D2D]"
                    />
                  </div>

                  <div>
                    <label className="block text-[#746D62] mb-1 font-medium">Message *</label>
                    <textarea
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className="w-full border border-[#E8DFD0] rounded-md p-2.5 text-[#191714] focus:outline-none focus:border-[#003D2D]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center space-x-2 px-8 py-3.5 bg-[#003D2D] text-[#FFF8ED] hover:bg-[#0B5940] rounded-full text-xs font-semibold uppercase tracking-wider transition-colors shadow-md"
                  >
                    <span>Send Message</span>
                    <Send size={14} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

