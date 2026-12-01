export type AppTab = 'onboarding' | 'home' | 'details' | 'enroll' | 'chat' | 'my';

export type ListingCategory =
  | '전체'
  | '전공서적'
  | '실습·기자재'
  | '전자기기'
  | '자취·생활'
  | '의류·과잠'
  | '나눔';

export type ListingStatus = '판매중' | '예약중' | '거래완료';

export type ItemCondition = '새상품' | '거의 새것' | '사용감 있음';

export interface StudentProfile {
  id: string;
  email?: string;
  nickname: string;
  major: string;
  student_year: string;
  preferred_spot: string;
  manner_temp: number;
  avatar_url?: string | null;
  created_at?: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  category: Exclude<ListingCategory, '전체'>;
  price: number;
  is_free: boolean;
  is_negotiable: boolean;
  condition: ItemCondition;
  location: string;
  description: string;
  images: string[];
  status: ListingStatus;
  view_count: number;
  like_count: number;
  chat_count: number;
  created_at: string;
  seller?: StudentProfile;
}

export interface ChatRoom {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  last_message: string | null;
  last_message_at: string;
  created_at: string;
  listing?: Listing;
  counterpart?: StudentProfile;
  unread_count?: number;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export type SupabaseSyncMode = 'live' | 'fallback';
