'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, Mail, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { fetchAdminApi } from '@/lib/admin-api';
import { useToast } from '@/context/ToastContext';
import { DeleteConfirmModal } from '@/components/admin/DeleteConfirmModal';

interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function AdminInquiriesPage() {
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadInquiries = async () => {
    setIsLoading(true);
    const res = await fetchAdminApi<ContactInquiry[]>('/settings/admin/inquiries');
    if (res.success && res.data) {
      setInquiries(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleToggleStatus = async (inq: ContactInquiry) => {
    const nextStatus = inq.status === 'RESOLVED' ? 'NEW' : 'RESOLVED';
    const res = await fetchAdminApi(`/settings/admin/inquiries/${inq.id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.success) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === inq.id ? { ...item, status: nextStatus } : item)),
      );
      toast.success(`Marked as ${nextStatus}`);
    } else {
      toast.error('Failed to update inquiry status');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetchAdminApi(`/settings/admin/inquiries/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (res.success) {
        setInquiries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        toast.success('Inquiry deleted');
        setDeleteTarget(null);
      } else {
        toast.error('Failed to delete inquiry');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-[#191714]">Customer Inquiries</h1>
        <p className="text-xs text-[#746D62] mt-0.5">
          Messages submitted through the storefront Contact Us form (stored in database)
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E8DFD0] shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-[#746D62]">Loading inquiries...</div>
        ) : inquiries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF6F0] text-[#003D2D] font-semibold border-b border-[#E8DFD0]">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Subject &amp; Message</th>
                  <th className="p-3.5">Received</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DFD0]/60">
                {inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[#FFF8ED]/70 align-top">
                    <td className="p-3.5 whitespace-nowrap">
                      <div className="font-semibold text-[#191714]">{inq.name}</div>
                      <a
                        href={`mailto:${inq.email}`}
                        className="text-[11px] text-[#003D2D] hover:underline inline-flex items-center gap-1 mt-0.5"
                      >
                        <Mail size={11} />
                        <span>{inq.email}</span>
                      </a>
                    </td>
                    <td className="p-3.5 max-w-md">
                      <div className="font-semibold text-[#191714]">{inq.subject}</div>
                      <p className="text-[#746D62] mt-1 whitespace-pre-line leading-relaxed">
                        {inq.message}
                      </p>
                    </td>
                    <td className="p-3.5 text-[#746D62] whitespace-nowrap">
                      {new Date(inq.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          inq.status === 'RESOLVED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {inq.status === 'RESOLVED' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                        <span>{inq.status}</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => handleToggleStatus(inq)}
                        className="px-2.5 py-1 rounded border border-[#E8DFD0] text-[11px] font-medium text-[#003D2D] hover:bg-[#FAF6F0] transition-colors"
                      >
                        {inq.status === 'RESOLVED' ? 'Reopen' : 'Mark Resolved'}
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ id: inq.id, title: inq.subject })}
                        className="p-1 text-red-600 hover:bg-red-50 rounded align-middle"
                        title="Delete Inquiry"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-xs text-[#746D62]">
            <MessageSquare className="w-8 h-8 text-[#C9A34A]/60 mx-auto mb-2" />
            <p className="font-serif text-base font-semibold text-[#191714]">No Customer Inquiries Yet</p>
            <p className="mt-1">Messages submitted on the Contact Us page will appear here.</p>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Inquiry"
        itemName={deleteTarget?.title}
        message="Are you sure you want to delete this customer inquiry?"
        confirmText="Delete Inquiry"
        isLoading={isDeleting}
      />
    </div>
  );
}
