import { Listing, ListingCategory, StudentProfile, ChatRoom, ChatMessage } from '../types';

export const INHA_MAJORS: string[] = [
  '컴퓨터정보공학과',
  '컴퓨터시스템공학과',
  '항공운항과',
  '항공기계공학과',
  '항공경영학과',
  '기계공학과',
  '기계설계공학과',
  '메카트로닉스공학과',
  '전기공학과',
  '전자공학과',
  '정보통신공학과',
  '건축학과',
  '토목환경공학과',
  '산업디자인학과',
  '패션디자인학과',
  '호텔경영학과',
  '관광경영학과',
  '비서학과',
];

export const STUDENT_YEARS: string[] = [
  '26학번',
  '25학번',
  '24학번',
  '23학번',
  '22학번',
  '21학번 이상',
];

export const CAMPUS_SPOTS: string[] = [
  '인하공전 7호관 앞',
  '본관 1층 로비',
  '학생회관 앞',
  '종합실습관 입구',
  '도서관(4호관) 앞',
  '인하공전 정문',
  '인하대역 후문 쪽',
];

export const MARKET_CATEGORIES: ListingCategory[] = [
  '전체',
  '전공서적',
  '실습·기자재',
  '전자기기',
  '자취·생활',
  '의류·과잠',
  '나눔',
];

export const QUICK_CHAT_PHRASES: string[] = [
  '안녕하세요! 아직 거래 가능한가요?',
  '오늘 수업 끝나고 7호관 앞에서 직거래 가능할까요?',
  '학생회관 앞이나 본관 로비에서도 거래 가능하신가요?',
  '계좌이체로 바로 입금하고 직거래 원합니다!',
];

export const SEED_PROFILES: Record<string, StudentProfile> = {
  'seed-seller-1': {
    id: 'seed-seller-1',
    nickname: '컴공23_민수',
    major: '컴퓨터정보공학과',
    student_year: '23학번',
    preferred_spot: '인하공전 7호관 앞',
    manner_temp: 38.4,
  },
  'seed-seller-2': {
    id: 'seed-seller-2',
    nickname: '기계24_서연',
    major: '항공기계공학과',
    student_year: '24학번',
    preferred_spot: '종합실습관 입구',
    manner_temp: 37.9,
  },
  'seed-seller-3': {
    id: 'seed-seller-3',
    nickname: '산디23_지훈',
    major: '산업디자인학과',
    student_year: '23학번',
    preferred_spot: '학생회관 앞',
    manner_temp: 39.2,
  },
  'seed-seller-4': {
    id: 'seed-seller-4',
    nickname: '자취생_유진',
    major: '호텔경영학과',
    student_year: '25학번',
    preferred_spot: '인하공전 정문',
    manner_temp: 37.1,
  },
  'seed-seller-5': {
    id: 'seed-seller-5',
    nickname: '항공24_도현',
    major: '항공운항과',
    student_year: '24학번',
    preferred_spot: '본관 1층 로비',
    manner_temp: 38.8,
  },
};

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'seed-listing-1',
    seller_id: 'seed-seller-1',
    title: '알고리즘 & 미분적분학 전공서적 일괄 판매 (필기 X)',
    category: '전공서적',
    price: 24000,
    is_free: false,
    is_negotiable: true,
    condition: '거의 새것',
    location: '인하공전 7호관 앞',
    description:
      '지난 학기 전공 수업 때 구매했는데 태블릿 PDF로만 공부해서 책 상태 아주 깨끗합니다. 모서리 구김 거의 없고 이름 적힌 부분도 없습니다. 7호관 1층 자판기 앞 직거래 선호해요!',
    images: ['/src/assets/images/item_textbook_coding_1796097295995.jpg'],
    status: '판매중',
    view_count: 68,
    like_count: 7,
    chat_count: 3,
    created_at: minsAgo(14),
    seller: SEED_PROFILES['seed-seller-1'],
  },
  {
    id: 'seed-listing-2',
    seller_id: 'seed-seller-2',
    title: '카시오 공학용 계산기 + 버니어 캘리퍼스 실습 세트',
    category: '실습·기자재',
    price: 32000,
    is_free: false,
    is_negotiable: false,
    condition: '거의 새것',
    location: '종합실습관 입구',
    description:
      '1학년 1학기 기계제도 및 기초실습 때 사용한 풀세트입니다. 계산기 액정 기스 없고, 스테인리스 캘리퍼스·삼각자·파우치까지 모두 포함입니다. 종합실습관 앞에서 바로 전해드릴게요.',
    images: ['/src/assets/images/item_aviation_kit_1796097297260.jpg'],
    status: '판매중',
    view_count: 92,
    like_count: 11,
    chat_count: 4,
    created_at: minsAgo(48),
    seller: SEED_PROFILES['seed-seller-2'],
  },
  {
    id: 'seed-listing-3',
    seller_id: 'seed-seller-3',
    title: '아이패드 에어 5세대 64GB + 애플펜슬 2세대 풀박스',
    category: '전자기기',
    price: 540000,
    is_free: false,
    is_negotiable: true,
    condition: '거의 새것',
    location: '학생회관 앞',
    description:
      '강의 필기용으로만 1년 정도 사용했습니다. 종이질감 필름 붙어있고 차콜 폴리오 케이스 같이 드립니다. 배터리 성능 양호하며 학생회관 카페 앞에서 직접 확인 후 거래 가능합니다.',
    images: ['/src/assets/images/item_ipad_stylus_1796097296526.jpg'],
    status: '예약중',
    view_count: 154,
    like_count: 19,
    chat_count: 6,
    created_at: minsAgo(135),
    seller: SEED_PROFILES['seed-seller-3'],
  },
  {
    id: 'seed-listing-4',
    seller_id: 'seed-seller-5',
    title: '네이비 울 바시티 자켓 (L사이즈, 실착 3회)',
    category: '의류·과잠',
    price: 45000,
    is_free: false,
    is_negotiable: true,
    condition: '거의 새것',
    location: '본관 1층 로비',
    description:
      '175cm 기준 여유 있게 잘 맞습니다. 드라이클리닝 완료해서 바로 입으실 수 있어요. 본관 로비나 도서관 앞에서 입어보시고 결정하셔도 됩니다.',
    images: ['/src/assets/images/item_varsity_jacket_1796097295814.jpg'],
    status: '판매중',
    view_count: 43,
    like_count: 5,
    chat_count: 1,
    created_at: minsAgo(240),
    seller: SEED_PROFILES['seed-seller-5'],
  },
  {
    id: 'seed-listing-5',
    seller_id: 'seed-seller-4',
    title: '미니멀 LED 스탠드 조명 무료나눔 (후문 자취방 정리)',
    category: '나눔',
    price: 0,
    is_free: true,
    is_negotiable: false,
    condition: '사용감 있음',
    location: '인하공전 정문',
    description:
      '본가로 들어가게 되어 밝기 3단 조절되는 LED 책상 스탠드 나눔합니다! 정상 작동 잘 되고 어댑터 포함입니다. 오늘 오후 4시 이후 정문 GS25 앞에서 받으실 분 연락주세요.',
    images: ['/src/assets/images/item_desk_lamp_1796097296498.jpg'],
    status: '판매중',
    view_count: 112,
    like_count: 14,
    chat_count: 5,
    created_at: minsAgo(390),
    seller: SEED_PROFILES['seed-seller-4'],
  },
];

export const SEED_CHAT_ROOMS: ChatRoom[] = [
  {
    id: 'seed-room-1',
    listing_id: 'seed-listing-1',
    buyer_id: 'guest-user',
    seller_id: 'seed-seller-1',
    last_message: '네! 오늘 오후 3시 30분 수업 끝나고 7호관 앞 괜찮으신가요?',
    last_message_at: minsAgo(6),
    created_at: minsAgo(35),
    listing: SEED_LISTINGS[0],
    counterpart: SEED_PROFILES['seed-seller-1'],
    unread_count: 1,
  },
];

export const SEED_MESSAGES: Record<string, ChatMessage[]> = {
  'seed-room-1': [
    {
      id: 'seed-msg-1',
      room_id: 'seed-room-1',
      sender_id: 'guest-user',
      content: '안녕하세요! 알고리즘이랑 미분적분학 전공책 두 권 다 구매 가능할까요?',
      created_at: minsAgo(30),
    },
    {
      id: 'seed-msg-2',
      room_id: 'seed-room-1',
      sender_id: 'seed-seller-1',
      content: '네, 아직 거래 가능합니다! 오늘 학교 오셨나요?',
      created_at: minsAgo(15),
    },
    {
      id: 'seed-msg-3',
      room_id: 'seed-room-1',
      sender_id: 'seed-seller-1',
      content: '네! 오늘 오후 3시 30분 수업 끝나고 7호관 앞 괜찮으신가요?',
      created_at: minsAgo(6),
    },
  ],
};

export const SUPABASE_SETUP_SQL = `-- 인하공전 마켓 (InhaTC Market) Supabase 테이블 및 RLS 설정 SQL
-- Supabase Dashboard > SQL Editor에 붙여넣고 실행하세요.

-- 1. 학생 프로필 테이블
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  nickname TEXT NOT NULL,
  major TEXT NOT NULL DEFAULT '컴퓨터정보공학과',
  student_year TEXT NOT NULL DEFAULT '24학번',
  preferred_spot TEXT NOT NULL DEFAULT '인하공전 7호관 앞',
  manner_temp NUMERIC(3,1) NOT NULL DEFAULT 36.5,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 상품 게시글 테이블
CREATE TABLE IF NOT EXISTS public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL DEFAULT 0,
  is_free BOOLEAN NOT NULL DEFAULT FALSE,
  is_negotiable BOOLEAN NOT NULL DEFAULT FALSE,
  condition TEXT NOT NULL DEFAULT '거의 새것',
  location TEXT NOT NULL DEFAULT '인하공전 7호관 앞',
  description TEXT NOT NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT '판매중',
  view_count INTEGER NOT NULL DEFAULT 0,
  like_count INTEGER NOT NULL DEFAULT 0,
  chat_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. 관심(찜) 목록 테이블
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

-- 4. 실시간 채팅방 테이블
CREATE TABLE IF NOT EXISTS public.chat_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_message TEXT,
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(listing_id, buyer_id)
);

-- 5. 채팅 메시지 테이블
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 권한 및 RLS 정책 활성화
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.profiles, public.listings TO anon;
GRANT ALL ON public.profiles, public.listings, public.favorites, public.chat_rooms, public.messages TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles public read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Profiles own insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Profiles own update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Listings public read" ON public.listings FOR SELECT USING (true);
CREATE POLICY "Listings auth insert" ON public.listings FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Listings owner update" ON public.listings FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Listings owner delete" ON public.listings FOR DELETE USING (auth.uid() = seller_id);

CREATE POLICY "Favorites own all" ON public.favorites FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "ChatRooms participant read" ON public.chat_rooms FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "ChatRooms participant insert" ON public.chat_rooms FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "ChatRooms participant update" ON public.chat_rooms FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Messages participant read" ON public.messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.chat_rooms r WHERE r.id = room_id AND (r.buyer_id = auth.uid() OR r.seller_id = auth.uid()))
);
CREATE POLICY "Messages participant insert" ON public.messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.chat_rooms r WHERE r.id = room_id AND (r.buyer_id = auth.uid() OR r.seller_id = auth.uid()))
);

-- Realtime 활성화
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages, public.chat_rooms;
`;
