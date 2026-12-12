'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import { fetchAdminApi } from '../../../lib/api';

export default function AdminSocialLinksPage() {
  const [links, setLinks] = useState<any[]>([]);
  const [platform, setPlatform] = useState('');
  const [url, setUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPlatform, setEditPlatform] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadLinks = async () => {
    const res = await fetchAdminApi<any[]>('/settings/admin/social-links');
    if (res.success && res.data) {
      setLinks(res.data);
    }
  };

  useEffect(() => {
    loadLinks();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platform.trim() || !url.trim()) return;

    setErrorMsg(null);
    setIsSaving(true);
    const res = await fetchAdminApi('/settings/admin/social-links', {
      method: 'POST',
      body: JSON.stringify({
        platform: platform.trim(),
        url: url.trim(),
        displayOrder: links.length + 1,
      }),
    });
    setIsSaving(false);

    if (!res.success) {
      setErrorMsg(res.message || 'Failed to save social link.');
      return;
    }

    setPlatform('');
    setUrl('');
    setIsAdding(false);
    loadLinks();
  };

  const startEdit = (link: any) => {
    setErrorMsg(null);
    setIsAdding(false);
    setEditingId(link.id);
    setEditPlatform(link.platform || '');
    setEditUrl(link.url || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditPlatform('');
    setEditUrl('');
    setErrorMsg(null);
  };

  const handleUpdate = async (id: string) => {
    if (!editPlatform.trim() || !editUrl.trim()) {
      setErrorMsg('Platform name and URL are required.');
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    const res = await fetchAdminApi(`/settings/admin/social-links/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        platform: editPlatform.trim(),
        url: editUrl.trim(),
      }),
    });
    setIsSaving(false);

    if (!res.success) {
      setErrorMsg(res.message || 'Failed to update social link.');
      return;
    }

    setEditingId(null);
    setEditPlatform('');
    setEditUrl('');
    loadLinks();
  };

  const handleDelete = async (id: string) => {
    if (editingId === id) cancelEdit();
    await fetchAdminApi(`/settings/admin/social-links/${id}`, { method: 'DELETE' });
    loadLinks();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#191714]">Social Links Management</h1>
          <p className="text-xs text-[#746D62] mt-0.5">Control Instagram, Facebook, WhatsApp and YouTube channels</p>
        </div>
        <button
          type="button"
          onClick={() => {
            cancelEdit();
            setIsAdding(!isAdding);
          }}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#003D2D] text-[#FFF8ED] rounded-lg text-xs font-semibold uppercase tracking-wider"
        >
          <Plus size={15} />
          <span>{isAdding ? 'Cancel' : 'Add Channel'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {errorMsg}
        </div>
      )}

      {isAdding && (
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-xl border border-[#E8DFD0] shadow-xs space-y-3 text-xs">
          <h3 className="font-serif font-semibold text-sm">Add Social Media Channel</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#746D62] mb-1 font-medium">Platform Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Instagram, Pinterest"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full border border-[#E8DFD0] rounded p-2 focus:outline-none focus:border-[#003D2D]"
              />
            </div>
            <div>
              <label className="block text-[#746D62] mb-1 font-medium">Profile URL</label>
              <input
                type="url"
                required
                placeholder="https://instagram.com/..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full border border-[#E8DFD0] rounded p-2 focus:outline-none focus:border-[#003D2D]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 bg-[#003D2D] text-white rounded font-semibold disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save Channel'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-[#E8DFD0] shadow-xs overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#FAF6F0] text-[#003D2D] font-semibold border-b border-[#E8DFD0]">
            <tr>
              <th className="p-3">Platform</th>
              <th className="p-3">URL</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFD0]/60">
            {links.map((l) => {
              const isEditing = editingId === l.id;
              return (
                <tr key={l.id} className="hover:bg-[#FFF8ED]">
                  <td className="p-3 font-semibold text-[#191714]">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editPlatform}
                        onChange={(e) => setEditPlatform(e.target.value)}
                        className="w-full border border-[#C9A34A] rounded px-2.5 py-1.5 text-xs font-semibold text-[#191714] bg-white focus:outline-none focus:ring-1 focus:ring-[#003D2D]"
                      />
                    ) : (
                      l.platform
                    )}
                  </td>
                  <td className="p-3 text-[#746D62] font-mono">
                    {isEditing ? (
                      <input
                        type="url"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleUpdate(l.id);
                          } else if (e.key === 'Escape') {
                            cancelEdit();
                          }
                        }}
                        className="w-full border border-[#C9A34A] rounded px-2.5 py-1.5 text-xs font-mono text-[#191714] bg-white focus:outline-none focus:ring-1 focus:ring-[#003D2D]"
                      />
                    ) : (
                      l.url
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    {isEditing ? (
                      <div className="inline-flex items-center space-x-1">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleUpdate(l.id)}
                          title="Save changes"
                          aria-label="Save changes"
                          className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded transition-colors disabled:opacity-50"
                        >
                          <Check size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          title="Cancel edit"
                          aria-label="Cancel edit"
                          className="p-1.5 text-[#746D62] hover:bg-gray-100 rounded transition-colors"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center space-x-1">
                        <button
                          type="button"
                          onClick={() => startEdit(l)}
                          title="Edit channel"
                          aria-label={`Edit ${l.platform}`}
                          className="p-1.5 text-[#003D2D] hover:bg-[#FAF6F0] rounded transition-colors"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(l.id)}
                          title="Delete channel"
                          aria-label={`Delete ${l.platform}`}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
