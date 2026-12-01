'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Video,
  Play,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  ExternalLink,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { fetchAdminApi } from '@/lib/admin-api';
import { ImageDropzone } from '@/components/admin/ImageDropzone';
import { useToast } from '@/context/ToastContext';
import { DeleteConfirmModal } from '@/components/admin/DeleteConfirmModal';

interface VideoReel {
  id: string;
  title: string;
  videoUrl: string;
  videoType: string;
  thumbnailUrl?: string | null;
  badgeText?: string | null;
  viewCount?: string | null;
  displayOrder: number;
  isActive: boolean;
  productId?: string | null;
  product?: {
    id: string;
    name: string;
    slug: string;
    regularPrice: any;
    salePrice?: any;
    images?: { url: string }[];
  } | null;
}

const BADGE_PRESETS = [
  'POPULAR',
  'CLASSIC',
  'NEW',
  'FASHION',
  'TRENDING',
  'VIRAL',
  'BEST SELLER',
  'FESTIVE LOOK',
];

export default function AdminReelsPage() {
  const { toast } = useToast();
  const [reels, setReels] = useState<VideoReel[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoType, setVideoType] = useState('AUTO');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [badgeText, setBadgeText] = useState('TRENDING');
  const [customBadge, setCustomBadge] = useState('');
  const [viewCount, setViewCount] = useState('50K');
  const [productId, setProductId] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    const [reelsRes, prodRes] = await Promise.all([
      fetchAdminApi<VideoReel[]>('/reels/admin/list'),
      fetchAdminApi<any>('/products/admin/list?limit=100'),
    ]);

    if (reelsRes.success && reelsRes.data) {
      setReels(reelsRes.data);
    }
    if (prodRes.success && prodRes.data) {
      const items = Array.isArray(prodRes.data)
        ? prodRes.data
        : prodRes.data.products || prodRes.data.items || [];
      setProducts(items);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setTitle('');
    setVideoUrl('');
    setVideoType('AUTO');
    setThumbnailUrl('');
    setBadgeText('TRENDING');
    setCustomBadge('');
    setViewCount('45K');
    setProductId('');
    setDisplayOrder(reels.length + 1);
    setIsActive(true);
    setIsEditing(true);
  };

  const handleOpenEdit = (reel: VideoReel) => {
    setEditingId(reel.id);
    setTitle(reel.title);
    setVideoUrl(reel.videoUrl);
    setVideoType(reel.videoType || 'AUTO');
    setThumbnailUrl(reel.thumbnailUrl || '');
    if (reel.badgeText && BADGE_PRESETS.includes(reel.badgeText)) {
      setBadgeText(reel.badgeText);
      setCustomBadge('');
    } else if (reel.badgeText) {
      setBadgeText('CUSTOM');
      setCustomBadge(reel.badgeText);
    } else {
      setBadgeText('');
      setCustomBadge('');
    }
    setViewCount(reel.viewCount || '');
    setProductId(reel.productId || '');
    setDisplayOrder(reel.displayOrder);
    setIsActive(reel.isActive);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !videoUrl.trim()) {
      toast.error('Please provide a reel title and video URL.');
      return;
    }

    setIsSubmitting(true);
    const finalBadge = badgeText === 'CUSTOM' ? customBadge.trim() : badgeText;

    const payload = {
      title,
      videoUrl,
      videoType: videoType === 'AUTO' ? undefined : videoType,
      thumbnailUrl: thumbnailUrl.trim() || null,
      badgeText: finalBadge || null,
      viewCount: viewCount.trim() || null,
      productId: productId || null,
      displayOrder: Number(displayOrder) || 1,
      isActive,
    };

    try {
      let res: any;
      if (editingId) {
        res = await fetchAdminApi(`/reels/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchAdminApi('/reels', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      const isSuccess = res && (res.success === true || res.data || res.id);
      if (isSuccess) {
        toast.success(editingId ? 'Video reel updated successfully!' : 'Video reel created successfully!');
        setIsEditing(false);
        loadData();
      } else {
        toast.error(res?.message || 'Failed to save video reel');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Network error while saving reel');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetchAdminApi(`/reels/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (res.success) {
        setReels((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        toast.success(`Video reel "${deleteTarget.title}" deleted`);
        setDeleteTarget(null);
      } else {
        toast.error(res.message || 'Failed to delete video reel');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete video reel');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (reel: VideoReel) => {
    const updatedStatus = !reel.isActive;
    const res = await fetchAdminApi(`/reels/${reel.id}`, {
      method: 'PUT',
      body: JSON.stringify({ isActive: updatedStatus }),
    });
    if (res.success) {
      setReels((prev) =>
        prev.map((r) => (r.id === reel.id ? { ...r, isActive: updatedStatus } : r)),
      );
      toast.success(updatedStatus ? 'Reel activated on storefront' : 'Reel hidden from storefront');
    } else {
      toast.error('Failed to update reel visibility');
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === reels.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const newReels = [...reels];
    const temp = newReels[index];
    newReels[index] = newReels[targetIndex];
    newReels[targetIndex] = temp;

    // Reassign displayOrder
    const reordered = newReels.map((item, idx) => ({
      ...item,
      displayOrder: idx + 1,
    }));
    setReels(reordered);

    const res = await fetchAdminApi('/reels/admin/reorder', {
      method: 'PATCH',
      body: JSON.stringify({
        items: reordered.map((r) => ({ id: r.id, displayOrder: r.displayOrder })),
      }),
    });

    if (res.success) {
      toast.success('Reels order saved');
    } else {
      toast.error('Failed to save reels order');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-serif font-bold text-[#002D21]">
              Video Reels & Shorts Showcase
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#002D21]/10 text-[#002D21] font-medium font-sans">
              Homepage Section
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Manage vertical video reels (Instagram Reels, YouTube Shorts, or CDN MP4s) shown right before New Arrivals.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#002D21] text-[#FFF8ED] rounded-lg text-sm font-medium hover:bg-[#003d2d] transition-colors shadow-sm self-start sm:self-auto"
        >
          <Plus size={18} />
          Add Video Reel
        </button>
      </div>

      {/* Grid of Reels Cards */}
      {isLoading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-gray-100">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#002D21] mb-2" />
          <p className="text-sm text-gray-500">Loading video reels...</p>
        </div>
      ) : reels.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-dashed border-gray-300">
          <Video className="mx-auto h-12 w-12 text-gray-300 mb-3" />
          <h3 className="text-base font-medium text-gray-900">No video reels added yet</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Add Instagram reels, YouTube shorts, or video links to showcase your festive collections.
          </p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#002D21] text-[#FFF8ED] rounded-lg text-sm font-medium hover:bg-[#003d2d] transition-colors"
          >
            <Plus size={16} />
            Add First Reel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {reels.map((reel, index) => (
            <div
              key={reel.id}
              className={`group relative bg-white rounded-xl border overflow-hidden flex flex-col transition-all duration-200 ${
                reel.isActive
                  ? 'border-gray-200 shadow-sm hover:shadow-md'
                  : 'border-dashed border-gray-300 opacity-60 bg-gray-50'
              }`}
            >
              {/* Vertical Card Preview (9:16 Aspect Ratio) */}
              <div className="relative aspect-[9/16] bg-black overflow-hidden">
                {(!reel.videoType ||
                  reel.videoType === 'DIRECT_CDN' ||
                  (!reel.videoUrl.includes('youtube.com') &&
                    !reel.videoUrl.includes('youtu.be') &&
                    !reel.videoUrl.includes('instagram.com'))) ? (
                  <video
                    src={reel.videoUrl}
                    poster={reel.thumbnailUrl || undefined}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onMouseEnter={(e) => {
                      const p = e.currentTarget.play();
                      if (p !== undefined) p.catch(() => {});
                    }}
                    onMouseLeave={(e) => e.currentTarget.pause()}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : reel.thumbnailUrl ? (
                  <Image
                    src={reel.thumbnailUrl}
                    alt={reel.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-[#002D21] to-black">
                    <Video className="h-10 w-10 text-white/40 mb-2" />
                    <span className="text-[11px] text-white/70 line-clamp-2">{reel.title}</span>
                  </div>
                )}

                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

                {/* Top Badges (Matching Screenshot) */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 z-10 pointer-events-none">
                  {reel.badgeText && (
                    <span className="bg-red-600/90 backdrop-blur-sm text-white font-bold text-[9px] uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                      {reel.badgeText}
                    </span>
                  )}
                  {reel.viewCount && (
                    <span className="ml-auto bg-black/60 backdrop-blur-sm text-white/95 text-[10px] font-medium px-2 py-0.5 rounded flex items-center gap-1 shadow-sm">
                      <Eye size={10} />
                      {reel.viewCount}
                    </span>
                  )}
                </div>

                {/* Play Button Icon in Center */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/30 flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-[#C9A34A] transition-all duration-200">
                    <Play size={16} className="fill-white translate-x-0.5" />
                  </div>
                </div>

                {/* Bottom Source & Product Badge */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 space-y-1 pointer-events-none">
                  <p className="text-white text-xs font-semibold line-clamp-2 leading-tight drop-shadow">
                    {reel.title}
                  </p>
                  {reel.product && (
                    <div className="flex items-center gap-1 text-[10px] text-[#C9A34A] bg-black/70 px-1.5 py-0.5 rounded backdrop-blur-sm truncate">
                      <ShoppingBag size={10} className="shrink-0" />
                      <span className="truncate">{reel.product.name}</span>
                    </div>
                  )}
                </div>

                {/* Type Pill */}
                <div className="absolute bottom-2 right-2 z-10">
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/20 text-white backdrop-blur-md uppercase tracking-tight font-mono">
                    {reel.videoType === 'INSTAGRAM' ? 'IG' : reel.videoType === 'YOUTUBE_SHORTS' ? 'YT' : 'CDN'}
                  </span>
                </div>
              </div>

              {/* Action Toolbar Below Card */}
              <div className="p-2.5 bg-white border-t border-gray-100 flex items-center justify-between text-gray-500">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMoveOrder(index, 'up')}
                    disabled={index === 0}
                    className="p-1 hover:text-[#002D21] disabled:opacity-30 disabled:hover:text-gray-500"
                    title="Move Left/Up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    onClick={() => handleMoveOrder(index, 'down')}
                    disabled={index === reels.length - 1}
                    className="p-1 hover:text-[#002D21] disabled:opacity-30 disabled:hover:text-gray-500"
                    title="Move Right/Down"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleActive(reel)}
                    className={`p-1 rounded transition-colors ${
                      reel.isActive ? 'text-emerald-600 hover:text-emerald-700' : 'text-gray-400 hover:text-gray-600'
                    }`}
                    title={reel.isActive ? 'Hide Reel' : 'Show Reel'}
                  >
                    {reel.isActive ? <Eye size={15} /> : <EyeOff size={15} />}
                  </button>
                  <button
                    onClick={() => handleOpenEdit(reel)}
                    className="p-1 hover:text-[#002D21] text-gray-600 transition-colors"
                    title="Edit Reel"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ id: reel.id, title: reel.title })}
                    className="p-1 hover:text-red-600 text-gray-400 transition-colors"
                    title="Delete Reel"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Add Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#002D21]/10 rounded-lg text-[#002D21]">
                  <Video size={18} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#002D21]">
                    {editingId ? 'Edit Video Reel' : 'Add New Video Reel'}
                  </h3>
                  <p className="text-xs text-gray-500">Provide video link, cover thumbnail, and details</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Reel Title / Outfit Description *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Royal Maroon Silk Anarkali Set"
                    required
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21] focus:border-transparent"
                  />
                </div>

                {/* Video URL */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Video URL (Instagram Reel, YouTube Shorts, or MP4 CDN link) *
                  </label>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.instagram.com/reel/... OR https://youtube.com/shorts/... OR https://cdn.../video.mp4"
                    required
                    className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21] focus:border-transparent font-mono text-xs"
                  />
                  <p className="text-[11px] text-gray-500 mt-1">
                    Supports Instagram reels, YouTube shorts, and direct MP4/WebM video URLs.
                  </p>
                </div>

                {/* Video Type Override */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                      Source Detection
                    </label>
                    <select
                      value={videoType}
                      onChange={(e) => setVideoType(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21]"
                    >
                      <option value="AUTO">Auto Detect from URL</option>
                      <option value="INSTAGRAM">Instagram Reel</option>
                      <option value="YOUTUBE_SHORTS">YouTube Shorts</option>
                      <option value="DIRECT_CDN">Direct CDN / MP4 Video</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={displayOrder}
                      onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 1)}
                      min={1}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21]"
                    />
                  </div>
                </div>

                {/* Cover Thumbnail */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Cover Thumbnail Image <span className="text-gray-400 font-normal lowercase">(optional - video auto-previews without thumbnail)</span>
                  </label>
                  <div className="space-y-2">
                    <ImageDropzone
                      value={thumbnailUrl}
                      onChange={(url) => setThumbnailUrl(url)}
                      label="Upload Optional Thumbnail (or leave empty for direct video preview)"
                    />
                    <input
                      type="url"
                      value={thumbnailUrl}
                      onChange={(e) => setThumbnailUrl(e.target.value)}
                      placeholder="Or paste direct image URL (optional)"
                      className="w-full px-3.5 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#002D21]"
                    />
                  </div>
                </div>

                {/* Badge & View Count */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                      Top-Left Badge
                    </label>
                    <select
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21]"
                    >
                      <option value="">No Badge</option>
                      {BADGE_PRESETS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                      <option value="CUSTOM">Custom Badge...</option>
                    </select>
                    {badgeText === 'CUSTOM' && (
                      <input
                        type="text"
                        value={customBadge}
                        onChange={(e) => setCustomBadge(e.target.value)}
                        placeholder="e.g. EXCLUSIVE"
                        className="mt-1.5 w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg uppercase font-semibold"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                      View Count Badge (Top-Right)
                    </label>
                    <input
                      type="text"
                      value={viewCount}
                      onChange={(e) => setViewCount(e.target.value)}
                      placeholder="e.g. 45.1K or 1.2M"
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21]"
                    />
                  </div>
                </div>

                {/* Product Linking: "Shop the Look" */}
                <div className="pt-2 border-t border-gray-100">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#002D21] mb-1 flex items-center gap-1.5">
                    <ShoppingBag size={14} className="text-[#C9A34A]" />
                    Tag Product ("Shop the Look" Feature)
                  </label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002D21]"
                  >
                    <option value="">-- No Tagged Product (Video Only) --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.salePrice || p.regularPrice ? `(₹${p.salePrice || p.regularPrice})` : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Customers can click to view and purchase this product directly while watching the video reel.
                  </p>
                </div>

                {/* Active Toggle */}
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="isActiveToggle"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-[#002D21] border-gray-300 rounded focus:ring-[#002D21]"
                  />
                  <label htmlFor="isActiveToggle" className="text-sm font-medium text-gray-700 select-none">
                    Display on storefront (Active)
                  </label>
                </div>
              </div>

              {/* Sticky Action Footer (Always visible at bottom!) */}
              <div className="bg-gray-50 border-t border-gray-200 px-6 py-3.5 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#002D21] text-[#FFF8ED] rounded-lg text-sm font-medium hover:bg-[#003d2d] transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                >
                  {isSubmitting ? (
                    <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  ) : (
                    <Check size={16} />
                  )}
                  {editingId ? 'Update Reel' : 'Save Reel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Reusable Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Video Reel"
        itemName={deleteTarget?.title}
        message="Are you sure you want to delete this video reel? It will be permanently removed from your homepage showcase."
        confirmText="Delete Reel"
        isLoading={isDeleting}
      />
    </div>
  );
}
