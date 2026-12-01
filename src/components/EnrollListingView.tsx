import React, { useRef, useState } from 'react';
import { ArrowLeft, Camera, X } from 'lucide-react';
import { CAMPUS_SPOTS, MARKET_CATEGORIES } from '../constants/inhaData';
import { ItemCondition, Listing, ListingCategory, StudentProfile } from '../types';
import { uploadListingImage } from '../services/marketService';
import { ItemThumbnail } from './ItemThumbnail';

interface EnrollListingViewProps {
  currentUser: StudentProfile;
  editingListing?: Listing | null;
  onCancel: () => void;
  onSubmitListing: (payload: {
    id?: string;
    title: string;
    category: Exclude<ListingCategory, '전체'>;
    price: number;
    is_free: boolean;
    is_negotiable: boolean;
    condition: ItemCondition;
    location: string;
    description: string;
    images: string[];
  }) => Promise<void>;
  onRequireAuth: () => void;
}

const ENROLL_CATEGORIES = MARKET_CATEGORIES.filter(
  (c): c is Exclude<ListingCategory, '전체'> => c !== '전체'
);

export const EnrollListingView: React.FC<EnrollListingViewProps> = ({
  currentUser,
  editingListing,
  onCancel,
  onSubmitListing,
  onRequireAuth,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editingListing?.title || '');
  const [category, setCategory] = useState<Exclude<ListingCategory, '전체'>>(
    editingListing?.category || '전공서적'
  );
  const [priceStr, setPriceStr] = useState(
    editingListing ? String(editingListing.price) : ''
  );
  const [isFree, setIsFree] = useState(editingListing?.is_free || false);
  const [isNegotiable, setIsNegotiable] = useState(
    editingListing?.is_negotiable ?? true
  );
  const [condition, setCondition] = useState<ItemCondition>(
    editingListing?.condition || '거의 새것'
  );
  const [location, setLocation] = useState(
    editingListing?.location || currentUser.preferred_spot || CAMPUS_SPOTS[0]
  );
  const [description, setDescription] = useState(editingListing?.description || '');
  const [images, setImages] = useState<string[]>(editingListing?.images || []);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const remaining = Math.max(0, 5 - images.length);
      const selected = Array.from(files).slice(0, remaining);
      const uploadedUrls: string[] = [];
      for (const file of selected) {
        const url = await uploadListingImage(file, currentUser.id);
        uploadedUrls.push(url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch {
      setErrorMsg('이미지 업로드 중 문제가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (currentUser.id === 'guest-user') {
      onRequireAuth();
      return;
    }

    if (!title.trim()) {
      setErrorMsg('상품 제목을 입력해 주세요.');
      return;
    }

    const numericPrice = isFree ? 0 : Number(priceStr.replace(/[^0-9]/g, ''));
    if (!isFree && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setErrorMsg('판매 가격을 1원 이상 입력하거나 무료나눔을 선택해 주세요.');
      return;
    }

    if (description.trim().length < 5) {
      setErrorMsg('상품 설명을 5자 이상 자세히 적어 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitListing({
        id: editingListing?.id,
        title: title.trim(),
        category,
        price: numericPrice,
        is_free: isFree,
        is_negotiable: isFree ? false : isNegotiable,
        condition,
        location,
        description: description.trim(),
        images,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : '등록 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-28 md:pb-12">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] -ml-2 px-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>취소</span>
        </button>
        <h1 className="text-base font-bold text-slate-900">
          {editingListing ? '상품 정보 수정' : '내 물건 팔기'}
        </h1>
        <div className="w-14" />
      </div>

      {currentUser.id === 'guest-user' && (
        <div className="mx-4 sm:mx-6 mt-4 rounded-2xl bg-blue-50 border border-blue-200 p-4 flex items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-700 font-medium">
            상품을 등록하려면 학우 로그인이 필요합니다.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#005BAC] text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            로그인하기
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">
        {/* Image Uploader */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-900">
              상품 사진 <span className="text-slate-400 font-normal tabular-nums">({images.length}/5)</span>
            </label>
            {uploadingImage && (
              <span className="text-xs font-medium text-[#005BAC]">사진 처리 중...</span>
            )}
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
            <button
              type="button"
              disabled={images.length >= 5 || uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="w-24 h-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white hover:border-[#005BAC] hover:bg-blue-50/40 flex flex-col items-center justify-center gap-1 text-slate-500 shrink-0 transition-colors disabled:opacity-50"
            >
              <Camera className="w-6 h-6 text-slate-400" />
              <span className="text-xs font-medium">사진 추가</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageFiles}
              className="hidden"
            />

            {images.map((imgUrl, idx) => (
              <div
                key={idx}
                className="relative w-24 h-24 rounded-2xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100"
              >
                <ItemThumbnail src={imgUrl} alt={`업로드 이미지 ${idx + 1}`} />
                <button
                  type="button"
                  aria-label="사진 삭제"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-900">제목</label>
          <input
            type="text"
            required
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 공업수학 전공서적 7판 (필기 거의 없음)"
            className="w-full h-12 px-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/15"
          />
        </div>

        {/* Category Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-900">카테고리</label>
          <div className="flex flex-wrap gap-2">
            {ENROLL_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (cat === '나눔') {
                      setIsFree(true);
                      setPriceStr('0');
                    }
                  }}
                  className={`min-h-[40px] px-3.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#005BAC] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price & Toggles */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-900">가격</label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => {
                  setIsFree(e.target.checked);
                  if (e.target.checked) setPriceStr('0');
                }}
                className="w-4 h-4 rounded border-slate-300 text-[#005BAC] focus:ring-[#005BAC]"
              />
              <span className="font-medium">무료나눔</span>
            </label>
          </div>

          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              disabled={isFree}
              value={isFree ? '무료나눔 (0원)' : priceStr}
              onChange={(e) => setPriceStr(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="판매 희망 가격 (원)"
              className="w-full h-12 px-4 pr-12 rounded-xl bg-white border border-slate-200 text-sm font-semibold tabular-nums text-slate-900 placeholder:text-slate-400 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-[#005BAC]"
            />
            {!isFree && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                원
              </span>
            )}
          </div>

          {!isFree && (
            <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={isNegotiable}
                onChange={(e) => setIsNegotiable(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#005BAC] focus:ring-[#005BAC]"
              />
              <span>가격 제안 받기</span>
            </label>
          )}
        </div>

        {/* Condition & Meetup Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">상품 상태</label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
              {(['새상품', '거의 새것', '사용감 있음'] as ItemCondition[]).map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setCondition(cond)}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    condition === cond
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">
              희망 교내 거래 장소
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#005BAC]"
            >
              {CAMPUS_SPOTS.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-900">자세한 설명</label>
          <textarea
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="과목명, 사용 기간, 필기나 하자 여부, 공강 시간 등 학우가 참고할 내용을 적어 주세요."
            className="w-full p-4 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/15"
          />
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-xl bg-[#005BAC] hover:bg-[#004687] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
        >
          {submitting
            ? '저장 중...'
            : editingListing
            ? '수정 완료'
            : '인하공전 마켓에 등록하기'}
        </button>
      </form>
    </div>
  );
};
