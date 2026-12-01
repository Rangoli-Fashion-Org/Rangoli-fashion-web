'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import {
  Play,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Volume2,
  VolumeX,
  ShoppingBag,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { fetchApi } from '../../lib/api';

export interface ReelProduct {
  id: string;
  name: string;
  slug: string;
  regularPrice: number | string;
  salePrice?: number | string | null;
  images?: { url: string }[];
}

export interface VideoReel {
  id: string;
  title: string;
  videoUrl: string;
  videoType: string;
  thumbnailUrl?: string | null;
  badgeText?: string | null;
  viewCount?: string | null;
  displayOrder: number;
  isActive: boolean;
  product?: ReelProduct | null;
}

const FALLBACK_REELS: VideoReel[] = [
  {
    id: 'reel-1',
    title: 'Lavender Chanderi Silk Kurti Set',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-in-traditional-dress-in-a-field-41555-large.mp4',
    videoType: 'DIRECT_CDN',
    badgeText: 'POPULAR',
    viewCount: '45.1K',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'reel-2',
    title: 'Handcrafted Chikankari Pastel Blue Suit',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-showing-a-fashion-dress-41558-large.mp4',
    videoType: 'DIRECT_CDN',
    badgeText: 'CLASSIC',
    viewCount: '78.4K',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'reel-3',
    title: 'Indigo Block-Printed Pure Cotton Kurti',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-model-posing-in-a-pink-and-gold-dress-41559-large.mp4',
    videoType: 'DIRECT_CDN',
    badgeText: 'NEW',
    viewCount: '12.1K',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'reel-4',
    title: 'Midnight Black Regal Anarkali Gown',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-wearing-a-gold-dress-41561-large.mp4',
    videoType: 'DIRECT_CDN',
    badgeText: 'FASHION',
    viewCount: '95.6K',
    displayOrder: 4,
    isActive: true,
  },
  {
    id: 'reel-5',
    title: 'Royal Mustard Bandhani Festive Flared Kurti',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-posing-in-traditional-indian-outfit-41560-large.mp4',
    videoType: 'DIRECT_CDN',
    badgeText: 'TRENDING',
    viewCount: '1.1M',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'reel-6',
    title: 'Crimson Leheriya Mirror Work Festive Kurta',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-model-holding-a-veil-in-an-ethnic-dress-41557-large.mp4',
    videoType: 'DIRECT_CDN',
    badgeText: 'VIRAL',
    viewCount: '52.1K',
    displayOrder: 6,
    isActive: true,
  },
];

// Helper to extract YouTube ID (handles Shorts, watch, youtu.be)
function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const shortsMatch = url.match(/(?:shorts\/|youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/);
    if (shortsMatch && shortsMatch[1]) {
      return `https://www.youtube.com/embed/${shortsMatch[1]}?autoplay=1&loop=1&playlist=${shortsMatch[1]}&modestbranding=1&rel=0&playsinline=1`;
    }
  } catch (e) {
    // ignore
  }
  return null;
}

// Helper to extract Instagram embed URL
function getInstagramEmbedUrl(url: string): string | null {
  try {
    const match = url.match(/instagram\.com\/(?:reel|p)\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://www.instagram.com/reel/${match[1]}/embed`;
    }
  } catch (e) {
    // ignore
  }
  return null;
}

// Individual Reel Card with seamless video preview on hover / idle
const ReelCard: React.FC<{
  reel: VideoReel;
  index: number;
  onSelect: (index: number) => void;
}> = ({ reel, index, onSelect }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const isDirectVideo =
    !reel.videoType ||
    reel.videoType === 'DIRECT_CDN' ||
    (!reel.videoUrl.includes('youtube.com') &&
      !reel.videoUrl.includes('youtu.be') &&
      !reel.videoUrl.includes('instagram.com'));

  // Get youtube thumbnail fallback if needed
  let fallbackThumb = reel.thumbnailUrl;
  if (
    !fallbackThumb &&
    (reel.videoType === 'YOUTUBE_SHORTS' ||
      reel.videoUrl.includes('youtube.com') ||
      reel.videoUrl.includes('youtu.be'))
  ) {
    const shortsMatch = reel.videoUrl.match(/(?:shorts\/|youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/);
    if (shortsMatch && shortsMatch[1]) {
      fallbackThumb = `https://img.youtube.com/vi/${shortsMatch[1]}/hqdefault.jpg`;
    }
  }

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (isDirectVideo && videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay policy prevent
        });
      }
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (isDirectVideo && videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <div
      onClick={() => onSelect(index)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative flex-none w-[170px] sm:w-[210px] md:w-[230px] aspect-[9/16] rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 snap-start border border-[#C9A34A]/25 bg-black"
    >
      {/* Video / Thumbnail Render */}
      {isDirectVideo ? (
        <video
          ref={videoRef}
          src={
            !reel.thumbnailUrl && !reel.videoUrl.includes('#')
              ? `${reel.videoUrl}#t=0.001`
              : reel.videoUrl
          }
          poster={reel.thumbnailUrl || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : fallbackThumb ? (
        <Image
          src={fallbackThumb}
          alt={reel.title}
          fill
          sizes="(max-width: 640px) 170px, (max-width: 768px) 210px, 230px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          unoptimized
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-[#002D21] to-black flex items-center justify-center">
          <Play className="w-12 h-12 text-[#C9A34A]/40" />
        </div>
      )}

      {/* Ambient Top & Bottom Shadow Gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/85 pointer-events-none transition-opacity duration-300 group-hover:opacity-70" />

      {/* Top Badges (Matches User Reference Image) */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1.5 z-10 pointer-events-none">
        {reel.badgeText && (
          <span className="bg-red-600/95 backdrop-blur-md text-white font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded shadow-sm">
            {reel.badgeText}
          </span>
        )}
        {reel.viewCount && (
          <span className="ml-auto bg-black/60 backdrop-blur-md text-white text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 border border-white/10 shadow-sm">
            <Eye size={10} className="text-[#C9A34A]" />
            {reel.viewCount}
          </span>
        )}
      </div>

      {/* Center Animated Play Icon (Subtly fades when video is playing on hover) */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none z-10 transition-opacity duration-300 ${
          isHovered && isDirectVideo ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-black/45 backdrop-blur-md border border-white/40 flex items-center justify-center text-white group-hover:scale-115 group-hover:bg-[#C9A34A] group-hover:border-[#C9A34A] transition-all duration-300 shadow-lg">
          <Play size={18} className="fill-white translate-x-0.5" />
        </div>
      </div>

      {/* Bottom Title & Tagged Product Pill */}
      <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none space-y-1.5">
        <p className="text-white text-xs sm:text-sm font-semibold line-clamp-2 leading-snug drop-shadow-md">
          {reel.title}
        </p>

        {reel.product ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/75 backdrop-blur-md text-[#FFF8ED] text-[11px] font-medium border border-[#C9A34A]/40 shadow-sm max-w-full">
            <ShoppingBag size={11} className="text-[#C9A34A] shrink-0" />
            <span className="truncate">{reel.product.name}</span>
          </div>
        ) : (
          <span className="text-[10px] text-white/70 block uppercase tracking-wider font-light">
            Watch Look
          </span>
        )}
      </div>
    </div>
  );
};

export const VideoReelsSection: React.FC = () => {
  const [reels, setReels] = useState<VideoReel[]>(FALLBACK_REELS);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [mounted, setMounted] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock and block background scrolling when video modal is open
  useEffect(() => {
    if (selectedIndex !== null) {
      const originalOverflow = document.body.style.overflow;
      const originalPaddingRight = document.body.style.paddingRight;
      const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollBarWidth > 0) {
        document.body.style.paddingRight = `${scrollBarWidth}px`;
      }
      return () => {
        document.body.style.overflow = originalOverflow;
        document.body.style.paddingRight = originalPaddingRight;
      };
    }
  }, [selectedIndex]);

  useEffect(() => {
    let isMounted = true;
    async function loadReels() {
      try {
        const res = await fetchApi<VideoReel[]>('/reels');
        if (isMounted && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setReels(res.data);
        }
      } catch (err) {
        // Fallback already in state
      }
    }
    loadReels();
    return () => {
      isMounted = false;
    };
  }, []);

  // Keyboard navigation for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') handleNextReel();
      if (e.key === 'ArrowLeft') handlePrevReel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, reels.length]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 320;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleNextReel = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! + 1) % reels.length);
  };

  const handlePrevReel = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! - 1 + reels.length) % reels.length);
  };

  const activeReel = selectedIndex !== null ? reels[selectedIndex] : null;

  return (
    <section className="relative w-full py-12 md:py-16 bg-[#FFFDF9] border-y border-[#C9A34A]/15 overflow-hidden">
      {/* Background Decorative Floral / Gold Accent */}
      <div
        className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[#C9A34A]/5 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-0 w-96 h-96 rounded-full bg-[#002D21]/5 blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#002D21]/5 border border-[#C9A34A]/30 mb-2.5">
              <Sparkles size={13} className="text-[#C9A34A]" />
              <span className="text-[11px] font-medium tracking-widest uppercase text-[#002D21]">
                Fashion in Motion
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#002D21] tracking-tight">
              Trending Festive Reels
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1 max-w-xl font-light">
              Watch our handcrafted silk silhouettes and celebratory edits come alive. Tap any video to shop the look.
            </p>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={() => handleScroll('left')}
              aria-label="Scroll left"
              className="w-10 h-10 rounded-full border border-gray-200 bg-white shadow-sm flex items-center justify-center text-[#002D21] hover:bg-[#002D21] hover:text-[#FFF8ED] hover:border-[#002D21] transition-all duration-200"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => handleScroll('right')}
              aria-label="Scroll right"
              className="w-10 h-10 rounded-full border border-gray-200 bg-white shadow-sm flex items-center justify-center text-[#002D21] hover:bg-[#002D21] hover:text-[#FFF8ED] hover:border-[#002D21] transition-all duration-200"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Video Cards Scroll Row */}
        <div
          ref={scrollContainerRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {reels.map((reel, index) => (
            <ReelCard
              key={reel.id || index}
              reel={reel}
              index={index}
              onSelect={setSelectedIndex}
            />
          ))}
        </div>
      </div>

      {/* Lightbox / Video Modal (TikTok / Instagram Reels Style) */}
      {mounted &&
        selectedIndex !== null &&
        activeReel &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 bg-black/95 backdrop-blur-xl animate-fadeIn"
            style={{ zIndex: 99999 }}
          >
            {/* Close Backdrop Click */}
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close modal overlay"
            />

            {/* Global Top-Right Screen Close Button (Desktop only; mobile uses the in-card close button) */}
            <button
              onClick={() => setSelectedIndex(null)}
              className="hidden sm:flex absolute top-6 right-6 z-30 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white items-center justify-center transition-all duration-200 border border-white/20 shadow-2xl backdrop-blur-md"
              aria-label="Close video"
            >
              <X size={22} />
            </button>

            {/* Modal Container */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-20 w-full max-w-sm sm:max-w-md aspect-[9/16] max-h-[92vh] bg-black rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15 flex flex-col justify-between ring-1 ring-white/10"
            >
              {/* Top Bar Controls */}
              <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between text-white drop-shadow-md">
                <div className="flex items-center gap-2">
                  {activeReel.badgeText && (
                    <span className="bg-red-600 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded shadow">
                      {activeReel.badgeText}
                    </span>
                  )}
                  {activeReel.viewCount && (
                    <span className="bg-black/60 backdrop-blur-md text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-white/15">
                      <Eye size={12} className="text-[#C9A34A]" />
                      {activeReel.viewCount} views
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* Mute/Unmute (for direct videos) */}
                  {(!activeReel.videoType || activeReel.videoType === 'DIRECT_CDN') && (
                    <button
                      onClick={() => {
                        setIsMuted(!isMuted);
                        if (activeVideoRef.current) {
                          activeVideoRef.current.muted = !isMuted;
                        }
                      }}
                      className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors"
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    </button>
                  )}

                  {/* Close Button on Mobile inside modal */}
                  <button
                    onClick={() => setSelectedIndex(null)}
                    className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors sm:hidden"
                    aria-label="Close video"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Video Player Center */}
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-black">
                {/* YouTube Shorts Embed */}
                {activeReel.videoType === 'YOUTUBE_SHORTS' ||
                activeReel.videoUrl.includes('youtube.com') ||
                activeReel.videoUrl.includes('youtu.be') ? (
                  <iframe
                    src={getYouTubeEmbedUrl(activeReel.videoUrl) || activeReel.videoUrl}
                    title={activeReel.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : activeReel.videoType === 'INSTAGRAM' ||
                  activeReel.videoUrl.includes('instagram.com') ? (
                  /* Instagram Reel Embed */
                  <iframe
                    src={getInstagramEmbedUrl(activeReel.videoUrl) || activeReel.videoUrl}
                    title={activeReel.title}
                    allowFullScreen
                    className="w-full h-full border-0 bg-black"
                  />
                ) : (
                  /* Native MP4 / CDN Video Player */
                  <video
                    ref={activeVideoRef}
                    src={activeReel.videoUrl}
                    poster={activeReel.thumbnailUrl || undefined}
                    autoPlay
                    loop
                    playsInline
                    muted={isMuted}
                    controls={false}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Bottom Floating Info & "Shop the Look" Product Card */}
              <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black via-black/85 to-transparent z-20 space-y-3">
                {/* Video Title */}
                <div>
                  <h3 className="text-white text-base font-semibold drop-shadow-md">
                    {activeReel.title}
                  </h3>
                </div>

                {/* Tagged Product Box */}
                {activeReel.product && (
                  <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-between gap-3 shadow-lg">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {activeReel.product.images?.[0]?.url && (
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-white/20">
                          <Image
                            src={activeReel.product.images[0].url}
                            alt={activeReel.product.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium truncate">
                          {activeReel.product.name}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#C9A34A] font-bold">
                            ₹{activeReel.product.salePrice || activeReel.product.regularPrice}
                          </span>
                          {activeReel.product.salePrice && (
                            <span className="text-white/50 line-through text-[10px]">
                              ₹{activeReel.product.regularPrice}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/products/${activeReel.product.slug}`}
                      className="px-3 py-1.5 rounded-lg bg-[#C9A34A] hover:bg-[#b89139] text-[#002D21] font-semibold text-xs shrink-0 flex items-center gap-1 shadow-md transition-colors"
                    >
                      <span>Shop</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                )}
              </div>

              {/* Left & Right Next/Prev Arrows on Lightbox */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevReel();
                }}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                aria-label="Previous reel"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextReel();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                aria-label="Next reel"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
};
