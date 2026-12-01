import React, { useMemo, useState } from 'react';
import { Heart, MapPin, MessageCircle, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { Listing, ListingCategory } from '../types';
import { CAMPUS_SPOTS, MARKET_CATEGORIES } from '../constants/inhaData';
import { formatPrice, formatRelativeTime } from '../utils/formatters';
import { ItemThumbnail } from './ItemThumbnail';

interface HomeMarketplaceViewProps {
  listings: Listing[];
  favorites: string[];
  loading: boolean;
  onSelectListing: (listing: Listing) => void;
  onToggleFavorite: (listingId: string) => void;
  onGoEnroll: () => void;
}

export const HomeMarketplaceView: React.FC<HomeMarketplaceViewProps> = ({
  listings,
  favorites,
  loading,
  onSelectListing,
  onToggleFavorite,
  onGoEnroll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ListingCategory>('전체');
  const [selectedSpot, setSelectedSpot] = useState<string>('전체 캠퍼스');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc' | 'popular'>('latest');

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings
      .filter((item) => {
        if (selectedCategory !== '전체' && item.category !== selectedCategory) return false;
        if (selectedSpot !== '전체 캠퍼스' && !item.location.includes(selectedSpot.replace('인하공전 ', ''))) {
          return false;
        }
        if (onlyAvailable && item.status === '거래완료') return false;
        if (q) {
          const haystack = `${item.title} ${item.description} ${item.category} ${item.location} ${item.seller?.major || ''}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'popular') return b.like_count - a.like_count;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [listings, searchQuery, selectedCategory, selectedSpot, onlyAvailable, sortBy]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-12 space-y-5">
      {/* Search & Campus Zone Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="전공서적, 실습도구, 과잠, 자취용품 검색"
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <MapPin className="w-4 h-4 text-[#005BAC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedSpot}
              onChange={(e) => setSelectedSpot(e.target.value)}
              aria-label="거래 장소 필터"
              className="w-full sm:w-44 h-11 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#005BAC]"
            >
              <option value="전체 캠퍼스">전체 캠퍼스</option>
              {CAMPUS_SPOTS.map((spot) => (
                <option key={spot} value={spot}>
                  {spot}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onGoEnroll}
            className="hidden sm:inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-[#005BAC] hover:bg-[#004687] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>내 물건 팔기</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {MARKET_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#005BAC] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-bar: Result count + Sort + Available toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          등록된 상품 <span className="font-semibold text-slate-900 tabular-nums">{filteredListings.length}</span>건
        </p>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 min-h-[40px] px-2 cursor-pointer text-sm text-slate-700 select-none">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#005BAC] focus:ring-[#005BAC]"
            />
            <span>거래가능만 보기</span>
          </label>

          <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 h-10">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'latest' | 'price_asc' | 'popular')}
              aria-label="정렬 방식"
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="latest">최신순</option>
              <option value="price_asc">가격 낮은순</option>
              <option value="popular">관심 많은순</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200/70" />
              <div className="p-3.5 space-y-2.5">
                <div className="h-3 w-24 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-5 w-20 bg-slate-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-800">
            조건에 맞는 상품이 아직 없어요
          </p>
          <p className="text-sm text-slate-500">
            다른 카테고리를 선택하거나 검색어를 초기화해 보세요.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('전체');
                setSelectedSpot('전체 캠퍼스');
                setOnlyAvailable(false);
              }}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              필터 초기화
            </button>
            <button
              type="button"
              onClick={onGoEnroll}
              className="min-h-[44px] px-4 rounded-xl bg-[#005BAC] text-white text-sm font-semibold hover:bg-[#004687]"
            >
              첫 상품 등록하기
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {filteredListings.map((item) => {
            const isLiked = favorites.includes(item.id);
            const isDone = item.status === '거래완료';

            return (
              <article
                key={item.id}
                className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/5"
              >
                {/* Product Image Container */}
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC]"
                  >
                    <ItemThumbnail
                      src={item.images[0]}
                      alt={item.title}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                        isDone ? 'opacity-60 grayscale-[35%]' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    aria-label={isLiked ? '관심 해제' : '관심 등록'}
                    className="absolute top-2 right-2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-slate-200/60 flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isLiked ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Product Body */}
                <button
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="p-3.5 flex-1 flex flex-col justify-between text-left"
                >
                  <div className="space-y-1.5">
                    {/* Unboxed metadata line per Zero-Pill Discipline */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                      <span className="font-medium text-slate-600">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.location.replace('인하공전 ', '')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{formatRelativeTime(item.created_at)}</span>
                    </div>

                    <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                  </div>

                  <div className="pt-3 mt-1 flex items-end justify-between gap-2">
                    <div>
                      {item.status !== '판매중' && (
                        <span
                          className={`block text-[11px] font-semibold mb-0.5 ${
                            item.status === '예약중' ? 'text-amber-600' : 'text-slate-500'
                          }`}
                        >
                          {item.status}
                        </span>
                      )}
                      <p
                        className={`text-base font-bold tabular-nums tracking-tight ${
                          item.is_free ? 'text-[#005BAC]' : 'text-slate-900'
                        }`}
                      >
                        {formatPrice(item.price, item.is_free)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400 tabular-nums shrink-0">
                      <span className="inline-flex items-center gap-0.5">
                        <Heart className="w-3.5 h-3.5" />
                        {item.like_count + (isLiked && item.id.startsWith('seed-') ? 1 : 0)}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <MessageCircle className="w-3.5 h-3.5" />
                        {item.chat_count}
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
