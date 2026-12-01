/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Home, MessageCircle, Plus, PlusSquare, User } from 'lucide-react';
import { supabase } from './supabaseClient';
import {
  createListing,
  createOrOpenChatRoom,
  deleteListing,
  fetchChatRooms,
  fetchFavorites,
  fetchListings,
  fetchOrCreateProfile,
  toggleFavorite,
  updateListing,
  updateStudentProfile,
} from './services/marketService';
import {
  AppTab,
  ChatRoom,
  ItemCondition,
  Listing,
  ListingCategory,
  ListingStatus,
  StudentProfile,
} from './types';
import { CAMPUS_SPOTS, INHA_MAJORS } from './constants/inhaData';
import { OnboardingView } from './components/OnboardingView';
import { HomeMarketplaceView } from './components/HomeMarketplaceView';
import { ListingDetailView } from './components/ListingDetailView';
import { EnrollListingView } from './components/EnrollListingView';
import { ChatView } from './components/ChatView';
import { MyInhaView } from './components/MyInhaView';

const GUEST_PROFILE: StudentProfile = {
  id: 'guest-user',
  nickname: '인하 게스트',
  major: '컴퓨터정보공학과',
  student_year: '24학번',
  preferred_spot: '인하공전 7호관 앞',
  manner_temp: 36.5,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('onboarding');
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<StudentProfile>(GUEST_PROFILE);

  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [needsSchemaSetup, setNeedsSchemaSetup] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const loadMarketplace = useCallback(async (profile: StudentProfile) => {
    setLoadingListings(true);
    try {
      const [listingRes, favs] = await Promise.all([
        fetchListings(),
        fetchFavorites(profile.id),
      ]);
      setListings(listingRes.listings);
      setNeedsSchemaSetup(listingRes.needsSchemaSetup);
      setFavorites(favs);

      const rooms = await fetchChatRooms(profile.id, listingRes.listings);
      setChatRooms(rooms);
    } finally {
      setLoadingListings(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      const { data } = await supabase.auth.getSession();
      const sessionUser = data.session?.user;

      if (sessionUser && mounted) {
        const meta = sessionUser.user_metadata || {};
        const profile = await fetchOrCreateProfile(sessionUser.id, {
          email: sessionUser.email,
          nickname: meta.nickname || sessionUser.email?.split('@')[0] || '인하학우',
          major: meta.major || INHA_MAJORS[0],
          student_year: meta.student_year || '24학번',
          preferred_spot: meta.preferred_spot || CAMPUS_SPOTS[0],
        });
        if (!mounted) return;
        setCurrentUser(profile);
        setActiveTab('home');
        await loadMarketplace(profile);
      } else if (mounted) {
        await loadMarketplace(GUEST_PROFILE);
      }
      if (mounted) setAuthReady(true);
    };

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          setCurrentUser(GUEST_PROFILE);
          setActiveTab('onboarding');
          await loadMarketplace(GUEST_PROFILE);
        } else if (event === 'SIGNED_IN' && session?.user) {
          const meta = session.user.user_metadata || {};
          const profile = await fetchOrCreateProfile(session.user.id, {
            email: session.user.email,
            nickname: meta.nickname || session.user.email?.split('@')[0] || '인하학우',
            major: meta.major || INHA_MAJORS[0],
            student_year: meta.student_year || '24학번',
            preferred_spot: meta.preferred_spot || CAMPUS_SPOTS[0],
          });
          setCurrentUser(profile);
          await loadMarketplace(profile);
        }
      }
    );

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadMarketplace]);

  const selectedListing =
    listings.find((l) => l.id === selectedListingId) || null;

  const handleAuthenticated = async (profile: StudentProfile) => {
    setCurrentUser(profile);
    setActiveTab('home');
    await loadMarketplace(profile);
    showToast(`${profile.nickname}님, 환영합니다!`);
  };

  const handleToggleFavorite = async (listingId: string) => {
    const isLiked = favorites.includes(listingId);
    const next = await toggleFavorite(currentUser.id, listingId, isLiked);
    setFavorites(next);
    showToast(isLiked ? '관심 목록에서 제외했습니다.' : '관심 상품에 추가했습니다.');
  };

  const handleOpenListingDetail = (listing: Listing) => {
    setSelectedListingId(listing.id);
    setActiveTab('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitListing = async (payload: {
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
  }) => {
    if (payload.id) {
      await updateListing(payload.id, {
        title: payload.title,
        category: payload.category,
        price: payload.price,
        is_free: payload.is_free,
        is_negotiable: payload.is_negotiable,
        condition: payload.condition,
        location: payload.location,
        description: payload.description,
        images: payload.images,
      });
      setListings((prev) =>
        prev.map((item) =>
          item.id === payload.id
            ? {
                ...item,
                ...payload,
              }
            : item
        )
      );
      setEditingListing(null);
      setSelectedListingId(payload.id);
      setActiveTab('details');
      showToast('상품 정보가 수정되었습니다.');
      return;
    }

    const { listing, syncedToSupabase } = await createListing({
      seller: currentUser,
      title: payload.title,
      category: payload.category,
      price: payload.price,
      is_free: payload.is_free,
      is_negotiable: payload.is_negotiable,
      condition: payload.condition,
      location: payload.location,
      description: payload.description,
      images: payload.images,
    });

    setListings((prev) => [listing, ...prev]);
    setSelectedListingId(listing.id);
    setActiveTab('details');
    showToast(
      syncedToSupabase
        ? '상품이 마켓에 등록되었습니다.'
        : '상품이 등록되었습니다. (로컬 미리보기 저장)'
    );
  };

  const handleChangeListingStatus = async (
    listingId: string,
    status: ListingStatus
  ) => {
    await updateListing(listingId, { status });
    setListings((prev) =>
      prev.map((item) => (item.id === listingId ? { ...item, status } : item))
    );
    setChatRooms((prev) =>
      prev.map((room) =>
        room.listing?.id === listingId
          ? { ...room, listing: { ...room.listing, status } }
          : room
      )
    );
    showToast(`거래 상태가 '${status}'으로 변경되었습니다.`);
  };

  const handleDeleteListing = async (listingId: string) => {
    await deleteListing(listingId);
    setListings((prev) => prev.filter((item) => item.id !== listingId));
    setSelectedListingId(null);
    setActiveTab('home');
    showToast('게시글이 삭제되었습니다.');
  };

  const handleStartChat = async (listing: Listing) => {
    if (currentUser.id === 'guest-user') {
      showToast('채팅을 시작하려면 먼저 로그인해 주세요.');
      setActiveTab('onboarding');
      return;
    }

    if (listing.seller_id === currentUser.id) {
      const existing = chatRooms.find((r) => r.listing_id === listing.id);
      if (existing) {
        setActiveRoomId(existing.id);
      }
      setActiveTab('chat');
      return;
    }

    const room = await createOrOpenChatRoom(currentUser, listing);
    setChatRooms((prev) => {
      if (prev.some((r) => r.id === room.id)) return prev;
      return [room, ...prev];
    });
    setActiveRoomId(room.id);
    setActiveTab('chat');
  };

  const handleUpdateRoomPreview = (
    roomId: string,
    lastMessage: string,
    timestamp: string
  ) => {
    setChatRooms((prev) =>
      prev
        .map((r) =>
          r.id === roomId
            ? { ...r, last_message: lastMessage, last_message_at: timestamp }
            : r
        )
        .sort(
          (a, b) =>
            new Date(b.last_message_at).getTime() -
            new Date(a.last_message_at).getTime()
        )
    );
  };

  const handleUpdateProfile = async (updated: StudentProfile) => {
    const { profile } = await updateStudentProfile(updated);
    setCurrentUser(profile);
    setListings((prev) =>
      prev.map((item) =>
        item.seller_id === profile.id ? { ...item, seller: profile } : item
      )
    );
    showToast('프로필이 저장되었습니다.');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentUser(GUEST_PROFILE);
    setActiveTab('onboarding');
    showToast('로그아웃되었습니다.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#005BAC] text-white font-extrabold text-lg flex items-center justify-center mx-auto">
            IT
          </div>
          <p className="text-sm font-medium text-slate-500">인하공전 마켓 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (activeTab === 'onboarding') {
    return (
      <>
        <OnboardingView
          onAuthenticated={handleAuthenticated}
          onContinueAsGuest={() => {
            setCurrentUser(GUEST_PROFILE);
            setActiveTab('home');
          }}
        />
        {toastMsg && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg">
            {toastMsg}
          </div>
        )}
      </>
    );
  }

  const showTopGlobalBar = activeTab !== 'details' && activeTab !== 'enroll';
  const showBottomMobileNav = activeTab === 'home' || activeTab === 'chat' || activeTab === 'my';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar Contract (Desktop 3-zone, Mobile compact 56px header) */}
      {showTopGlobalBar && (
        <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="text-lg font-extrabold tracking-tight text-[#005BAC] whitespace-nowrap shrink-0 flex items-center gap-2"
            >
              <span>인하공전 마켓</span>
            </button>

            {/* Zone 2: Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                  activeTab === 'home'
                    ? 'text-[#005BAC]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                마켓 홈
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                  activeTab === 'chat'
                    ? 'text-[#005BAC]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                채팅
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('my')}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                  activeTab === 'my'
                    ? 'text-[#005BAC]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                MY 인하
              </button>
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingListing(null);
                  setActiveTab('enroll');
                }}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#005BAC] hover:bg-[#004687] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>물건 팔기</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeMarketplaceView
            listings={listings}
            favorites={favorites}
            loading={loadingListings}
            onSelectListing={handleOpenListingDetail}
            onToggleFavorite={handleToggleFavorite}
            onGoEnroll={() => {
              setEditingListing(null);
              setActiveTab('enroll');
            }}
          />
        )}

        {activeTab === 'details' && selectedListing && (
          <ListingDetailView
            listing={selectedListing}
            currentUser={currentUser}
            isLiked={favorites.includes(selectedListing.id)}
            onBack={() => setActiveTab('home')}
            onToggleFavorite={handleToggleFavorite}
            onStartChat={handleStartChat}
            onEditListing={(item) => {
              setEditingListing(item);
              setActiveTab('enroll');
            }}
            onDeleteListing={handleDeleteListing}
            onChangeStatus={handleChangeListingStatus}
          />
        )}

        {activeTab === 'enroll' && (
          <EnrollListingView
            currentUser={currentUser}
            editingListing={editingListing}
            onCancel={() => {
              setEditingListing(null);
              setActiveTab(selectedListing ? 'details' : 'home');
            }}
            onSubmitListing={handleSubmitListing}
            onRequireAuth={() => setActiveTab('onboarding')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            currentUser={currentUser}
            rooms={chatRooms}
            activeRoomId={activeRoomId}
            onSelectRoom={setActiveRoomId}
            onUpdateRoomPreview={handleUpdateRoomPreview}
            onOpenListing={handleOpenListingDetail}
            onChangeListingStatus={handleChangeListingStatus}
          />
        )}

        {activeTab === 'my' && (
          <MyInhaView
            currentUser={currentUser}
            listings={listings}
            favorites={favorites}
            needsSchemaSetup={needsSchemaSetup}
            onSelectListing={handleOpenListingDetail}
            onUpdateProfile={handleUpdateProfile}
            onSignOut={handleSignOut}
            onOpenAuth={() => setActiveTab('onboarding')}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      {showBottomMobileNav && (
        <nav
          aria-label="하단 내비게이션"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
        >
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'home' ? 'text-[#005BAC]' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={activeTab === 'home' ? 2.4 : 1.8} />
            <span className="text-[11px] font-semibold tracking-tight">홈</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingListing(null);
              setActiveTab('enroll');
            }}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-[#005BAC]"
          >
            <PlusSquare className="w-5 h-5" strokeWidth={1.8} />
            <span className="text-[11px] font-semibold tracking-tight">등록</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'chat' ? 'text-[#005BAC]' : 'text-slate-500'
            }`}
          >
            <MessageCircle className="w-5 h-5" strokeWidth={activeTab === 'chat' ? 2.4 : 1.8} />
            <span className="text-[11px] font-semibold tracking-tight">채팅</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
              activeTab === 'my' ? 'text-[#005BAC]' : 'text-slate-500'
            }`}
          >
            <User className="w-5 h-5" strokeWidth={activeTab === 'my' ? 2.4 : 1.8} />
            <span className="text-[11px] font-semibold tracking-tight">MY 인하</span>
          </button>
        </nav>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg whitespace-nowrap"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
