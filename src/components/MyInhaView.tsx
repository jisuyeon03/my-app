import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Edit2,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  Package,
  X,
} from 'lucide-react';
import {
  CAMPUS_SPOTS,
  INHA_MAJORS,
  STUDENT_YEARS,
  SUPABASE_SETUP_SQL,
} from '../constants/inhaData';
import { Listing, StudentProfile } from '../types';
import { formatPrice, formatRelativeTime } from '../utils/formatters';
import { ItemThumbnail } from './ItemThumbnail';

interface MyInhaViewProps {
  currentUser: StudentProfile;
  listings: Listing[];
  favorites: string[];
  needsSchemaSetup: boolean;
  onSelectListing: (listing: Listing) => void;
  onUpdateProfile: (profile: StudentProfile) => Promise<void>;
  onSignOut: () => void;
  onOpenAuth: () => void;
}

export const MyInhaView: React.FC<MyInhaViewProps> = ({
  currentUser,
  listings,
  favorites,
  needsSchemaSetup,
  onSelectListing,
  onUpdateProfile,
  onSignOut,
  onOpenAuth,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'sales' | 'likes' | 'settings'>('sales');
  const [editingProfile, setEditingProfile] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [nickname, setNickname] = useState(currentUser.nickname);
  const [major, setMajor] = useState(currentUser.major);
  const [studentYear, setStudentYear] = useState(currentUser.student_year);
  const [preferredSpot, setPreferredSpot] = useState(currentUser.preferred_spot);
  const [saving, setSaving] = useState(false);

  const isGuest = currentUser.id === 'guest-user';

  const mySales = useMemo(
    () => listings.filter((item) => item.seller_id === currentUser.id),
    [listings, currentUser.id]
  );

  const myLikes = useMemo(
    () => listings.filter((item) => favorites.includes(item.id)),
    [listings, favorites]
  );

  const completedCount = mySales.filter((l) => l.status === '거래완료').length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({
        ...currentUser,
        nickname: nickname.trim() || currentUser.nickname,
        major,
        student_year: studentYear,
        preferred_spot: preferredSpot,
      });
      setEditingProfile(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setCopiedSql(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-6">
      {/* Profile Card */}
      <section className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#005BAC] text-white font-bold text-xl flex items-center justify-center shrink-0">
              {currentUser.nickname.slice(0, 2)}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900 truncate">
                  {currentUser.nickname}
                </h1>
              </div>
              <p className="text-sm text-slate-600 truncate">
                {currentUser.major} · {currentUser.student_year}
              </p>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#005BAC]" />
                <span>주 거래 장소: {currentUser.preferred_spot}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isGuest ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[44px] px-4 rounded-xl bg-[#005BAC] hover:bg-[#004687] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>학우 로그인 / 가입</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setNickname(currentUser.nickname);
                    setMajor(currentUser.major);
                    setStudentYear(currentUser.student_year);
                    setPreferredSpot(currentUser.preferred_spot);
                    setEditingProfile(true);
                  }}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>프로필 수정</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-600 inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>로그아웃</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Clean Summary Metrics */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">캠퍼스 매너온도</p>
            <p className="text-lg font-bold text-[#005BAC] tabular-nums mt-0.5">
              {currentUser.manner_temp.toFixed(1)}°C
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">등록 / 거래완료</p>
            <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
              {mySales.length} <span className="text-xs font-medium text-slate-400">/ {completedCount}건</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">관심 상품</p>
            <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
              {myLikes.length}건
            </p>
          </div>
        </div>
      </section>

      {/* Activity Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveSubTab('sales')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
            activeSubTab === 'sales'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          판매내역 ({mySales.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('likes')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
            activeSubTab === 'likes'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          관심목록 ({myLikes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('settings')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
            activeSubTab === 'settings'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          캠퍼스 설정
        </button>
      </div>

      {/* Tab Content */}
      {activeSubTab === 'sales' && (
        <div className="space-y-3">
          {mySales.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <Package className="w-10 h-10 text-slate-300 mx-auto" strokeWidth={1.5} />
              <p className="text-sm font-semibold text-slate-800">아직 등록한 상품이 없어요</p>
              <p className="text-xs text-slate-500">
                안 쓰는 전공서적이나 실습 도구를 학우들에게 판매해 보세요.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              {mySales.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="w-full p-4 flex items-center gap-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                    <ItemThumbnail src={item.images[0]} alt={item.title} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#005BAC]">{item.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTime(item.created_at)}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatPrice(item.price, item.is_free)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'likes' && (
        <div className="space-y-3">
          {myLikes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" strokeWidth={1.5} />
              <p className="text-sm font-semibold text-slate-800">관심 등록한 상품이 없어요</p>
              <p className="text-xs text-slate-500">
                마음에 드는 상품의 하트를 눌러 빠르게 모아볼 수 있습니다.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              {myLikes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="w-full p-4 flex items-center gap-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                    <ItemThumbnail src={item.images[0]} alt={item.title} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.status}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatPrice(item.price, item.is_free)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'settings' && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-900">
                Supabase 데이터베이스 스키마 설정 SQL
              </p>
              <p className="text-xs text-slate-500">
                {needsSchemaSetup
                  ? '테이블 또는 권한 설정이 아직 완료되지 않았습니다. 아래 SQL을 Supabase SQL Editor에서 실행해 주세요.'
                  : '인하공전 마켓 Supabase 테이블 및 RLS 정책 SQL 스크립트를 확인합니다.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSqlModal(true)}
              className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 shrink-0"
            >
              <Database className="w-4 h-4 text-[#005BAC]" />
              <span>SQL 보기</span>
            </button>
          </div>

          <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-900">교내 안전 직거래 안내</p>
              <p className="text-xs text-slate-500">
                가급적 학생회관, 본관 로비, 7호관 앞 등 교내 공용 공간에서 대면 확인 후 거래하세요.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 border border-slate-200 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">학우 프로필 수정</h2>
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  닉네임
                </label>
                <input
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#005BAC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    소속 학과
                  </label>
                  <select
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#005BAC]"
                  >
                    {INHA_MAJORS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    학번
                  </label>
                  <select
                    value={studentYear}
                    onChange={(e) => setStudentYear(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#005BAC]"
                  >
                    {STUDENT_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  주 직거래 장소
                </label>
                <select
                  value={preferredSpot}
                  onChange={(e) => setPreferredSpot(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#005BAC]"
                >
                  {CAMPUS_SPOTS.map((spot) => (
                    <option key={spot} value={spot}>
                      {spot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="h-11 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-11 rounded-xl bg-[#005BAC] text-white text-sm font-semibold hover:bg-[#004687]"
                >
                  {saving ? '저장 중...' : '저장하기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supabase Setup SQL Modal */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-4 border border-slate-200 shadow-xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Supabase 테이블 & RLS 초기화 SQL
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Supabase Dashboard &gt; SQL Editor에 복사하여 실행하면 실시간 DB/채팅이 바로 활성화됩니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <pre className="flex-1 overflow-auto rounded-xl bg-slate-900 text-slate-100 p-4 text-xs font-mono leading-relaxed">
              {SUPABASE_SETUP_SQL}
            </pre>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCopySql}
                className="min-h-[44px] px-4 rounded-xl bg-[#005BAC] hover:bg-[#004687] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSql ? '복사되었습니다' : 'SQL 전체 복사'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
