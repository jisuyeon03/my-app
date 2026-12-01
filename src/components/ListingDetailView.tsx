import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  Trash2,
} from 'lucide-react';
import { Listing, ListingStatus, StudentProfile } from '../types';
import { formatPrice, formatRelativeTime } from '../utils/formatters';
import { ItemThumbnail } from './ItemThumbnail';

interface ListingDetailViewProps {
  listing: Listing;
  currentUser: StudentProfile;
  isLiked: boolean;
  onBack: () => void;
  onToggleFavorite: (listingId: string) => void;
  onStartChat: (listing: Listing) => void;
  onEditListing: (listing: Listing) => void;
  onDeleteListing: (listingId: string) => void;
  onChangeStatus: (listingId: string, status: ListingStatus) => void;
}

export const ListingDetailView: React.FC<ListingDetailViewProps> = ({
  listing,
  currentUser,
  isLiked,
  onBack,
  onToggleFavorite,
  onStartChat,
  onEditListing,
  onDeleteListing,
  onChangeStatus,
}) => {
  const [imageIdx, setImageIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isOwner = currentUser.id === listing.seller_id;
  const images = listing.images.length > 0 ? listing.images : [''];
  const seller = listing.seller || {
    id: listing.seller_id,
    nickname: '인하공전 학우',
    major: '인하공업전문대학',
    student_year: '재학생',
    preferred_spot: listing.location,
    manner_temp: 36.5,
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-28 md:pb-12">
      {/* Top Action Header */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] min-w-[44px] -ml-2 px-2 flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>목록으로</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] px-3 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-[#005BAC]" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? '복사됨' : '공유'}</span>
          </button>

          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => onEditListing(listing)}
                className="min-h-[44px] px-3 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5"
              >
                <Edit3 className="w-4 h-4" />
                <span>수정</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[44px] px-3 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>삭제</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Split Content on Desktop, Vertical Flow on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-4 sm:p-6">
        {/* Left Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
            <ItemThumbnail src={images[imageIdx]} alt={listing.title} />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="이전 사진"
                  onClick={() => setImageIdx((prev) => (prev - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-white"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="다음 사진"
                  onClick={() => setImageIdx((prev) => (prev + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-white"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-slate-900/60 px-2.5 py-1 rounded-full">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`사진 ${idx + 1}`}
                      onClick={() => setImageIdx(idx)}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        idx === imageIdx ? 'bg-white' : 'bg-white/40'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Seller Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#005BAC]/10 text-[#005BAC] font-bold text-sm flex items-center justify-center shrink-0">
                {seller.nickname.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{seller.nickname}</p>
                <p className="text-xs text-slate-500 truncate">
                  {seller.major} · {seller.student_year}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-xs text-slate-400">캠퍼스 매너온도</p>
              <p className="text-sm font-bold text-[#005BAC] tabular-nums">
                {seller.manner_temp.toFixed(1)}°C
              </p>
            </div>
          </div>
        </div>

        {/* Right Purchase & Description Module */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 space-y-5">
            {/* Unboxed Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#005BAC]">{listing.category}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(listing.created_at)}</span>
              <span aria-hidden="true">·</span>
              <span>상태: {listing.condition}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-semibold ${
                  listing.status === '판매중'
                    ? 'text-emerald-700'
                    : listing.status === '예약중'
                    ? 'text-amber-600'
                    : 'text-slate-500'
                }`}
              >
                {listing.status}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug text-balance">
                {listing.title}
              </h1>
              <div className="flex items-baseline gap-2.5">
                <p className="text-2xl font-extrabold text-slate-900 tabular-nums tracking-tight">
                  {formatPrice(listing.price, listing.is_free)}
                </p>
                {listing.is_negotiable && !listing.is_free && (
                  <span className="text-xs font-medium text-slate-500">가격 제안 가능</span>
                )}
              </div>
            </div>

            {/* Owner Status Control */}
            {isOwner && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-xs font-semibold text-slate-600">거래 상태 변경</p>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  {(['판매중', '예약중', '거래완료'] as ListingStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onChangeStatus(listing.id, st)}
                      className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                        listing.status === st
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="pt-4 border-t border-slate-100">
              <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Campus Meetup Location Box */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#005BAC] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-slate-500">희망 직거래 장소</p>
                <p className="text-sm font-semibold text-slate-900">{listing.location}</p>
              </div>
            </div>

            {/* Quiet Stats Line */}
            <div className="pt-2 flex items-center gap-3 text-xs text-slate-400 tabular-nums">
              <span>관심 {listing.like_count + (isLiked && listing.id.startsWith('seed-') ? 1 : 0)}</span>
              <span aria-hidden="true">·</span>
              <span>채팅 {listing.chat_count}</span>
              <span aria-hidden="true">·</span>
              <span>조회 {listing.view_count}</span>
            </div>

            {/* Desktop Inline CTA */}
            <div className="hidden md:flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(listing.id)}
                className={`h-12 px-4 rounded-xl border font-semibold text-sm inline-flex items-center gap-2 transition-colors ${
                  isLiked
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>관심</span>
              </button>

              <button
                type="button"
                disabled={listing.status === '거래완료' && !isOwner}
                onClick={() => onStartChat(listing)}
                className="flex-1 h-12 rounded-xl bg-[#005BAC] hover:bg-[#004687] disabled:bg-slate-300 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {isOwner
                    ? '이 상품 채팅방 보기'
                    : listing.status === '거래완료'
                    ? '거래가 완료된 상품입니다'
                    : '판매자와 채팅하기'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 pb-safe flex items-center gap-3">
        <button
          type="button"
          onClick={() => onToggleFavorite(listing.id)}
          aria-label={isLiked ? '관심 해제' : '관심 등록'}
          className="w-12 h-12 rounded-xl border border-slate-200 flex items-center justify-center shrink-0"
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-slate-900 tabular-nums truncate">
            {formatPrice(listing.price, listing.is_free)}
          </p>
          <p className="text-xs text-slate-500 truncate">
            {listing.is_negotiable && !listing.is_free ? '가격 제안 가능' : listing.location}
          </p>
        </div>

        <button
          type="button"
          disabled={listing.status === '거래완료' && !isOwner}
          onClick={() => onStartChat(listing)}
          className="h-12 px-5 rounded-xl bg-[#005BAC] hover:bg-[#004687] disabled:bg-slate-300 text-white font-semibold text-sm whitespace-nowrap shrink-0"
        >
          {isOwner ? '채팅방' : listing.status === '거래완료' ? '거래완료' : '채팅하기'}
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 border border-slate-200 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">게시글을 삭제할까요?</h3>
            <p className="text-sm text-slate-600">
              삭제된 게시글은 복구할 수 없으며, 관심 목록에서도 제외됩니다.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-11 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  onDeleteListing(listing.id);
                }}
                className="h-11 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
              >
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
