import { supabase } from '../supabaseClient';
import {
  ChatMessage,
  ChatRoom,
  ItemCondition,
  Listing,
  ListingCategory,
  ListingStatus,
  StudentProfile,
} from '../types';
import {
  SEED_CHAT_ROOMS,
  SEED_LISTINGS,
  SEED_MESSAGES,
  SEED_PROFILES,
} from '../constants/inhaData';

const LS_KEYS = {
  LISTINGS: 'inhatc_market_listings_v1',
  FAVORITES: 'inhatc_market_favorites_v1',
  ROOMS: 'inhatc_market_rooms_v1',
  MESSAGES: 'inhatc_market_messages_v1',
  PROFILE: 'inhatc_market_profile_v1',
};

function isMissingOrDeniedTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code || '';
  const msg = (error.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    code === '42501' ||
    msg.includes('could not find the table') ||
    msg.includes('permission denied') ||
    msg.includes('does not exist')
  );
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface ListingsFetchResult {
  listings: Listing[];
  isLiveSupabase: boolean;
  needsSchemaSetup: boolean;
}

export async function fetchListings(): Promise<ListingsFetchResult> {
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .order('created_at', { ascending: false });

  if (!error && Array.isArray(data)) {
    const sellerIds = Array.from(new Set(data.map((item) => item.seller_id).filter(Boolean)));
    const profileMap: Record<string, StudentProfile> = { ...SEED_PROFILES };

    if (sellerIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .in('id', sellerIds);

      if (Array.isArray(profilesData)) {
        profilesData.forEach((p) => {
          profileMap[p.id] = p as StudentProfile;
        });
      }
    }

    const mapped: Listing[] = data.map((row) => ({
      id: String(row.id),
      seller_id: String(row.seller_id),
      title: String(row.title || '제목 없음'),
      category: (row.category || '전공서적') as Exclude<ListingCategory, '전체'>,
      price: Number(row.price ?? 0),
      is_free: Boolean(row.is_free),
      is_negotiable: Boolean(row.is_negotiable),
      condition: (row.condition || '거의 새것') as ItemCondition,
      location: String(row.location || '인하공전 7호관 앞'),
      description: String(row.description || ''),
      images: Array.isArray(row.images) ? row.images : [],
      status: (row.status || '판매중') as ListingStatus,
      view_count: Number(row.view_count ?? 0),
      like_count: Number(row.like_count ?? 0),
      chat_count: Number(row.chat_count ?? 0),
      created_at: String(row.created_at || new Date().toISOString()),
      seller: profileMap[row.seller_id] || {
        id: String(row.seller_id),
        nickname: '인하공전 학우',
        major: '인하공업전문대학',
        student_year: '재학생',
        preferred_spot: String(row.location || '인하공전 캠퍼스'),
        manner_temp: 36.5,
      },
    }));

    // If database is live but empty, combine cleanly or return empty live array?
    // Returning live array if >=1, or showing seed items alongside if DB has 0 rows so first-time preview isn't barren.
    if (mapped.length > 0) {
      return { listings: mapped, isLiveSupabase: true, needsSchemaSetup: false };
    }
    const localExtra = readLocal<Listing[]>(LS_KEYS.LISTINGS, []);
    return {
      listings: [...localExtra, ...SEED_LISTINGS],
      isLiveSupabase: true,
      needsSchemaSetup: false,
    };
  }

  const needsSetup = isMissingOrDeniedTableError(error);
  const localListings = readLocal<Listing[]>(LS_KEYS.LISTINGS, []);
  const merged = [...localListings, ...SEED_LISTINGS];
  return {
    listings: merged,
    isLiveSupabase: false,
    needsSchemaSetup: needsSetup,
  };
}

export interface UpsertProfileInput {
  id: string;
  email?: string;
  nickname: string;
  major: string;
  student_year: string;
  preferred_spot: string;
}

export async function fetchOrCreateProfile(
  userId: string,
  fallbackMeta?: Partial<UpsertProfileInput>
): Promise<StudentProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (!error && data) {
    const profile = data as StudentProfile;
    writeLocal(LS_KEYS.PROFILE, profile);
    return profile;
  }

  const newProfile: StudentProfile = {
    id: userId,
    email: fallbackMeta?.email,
    nickname: fallbackMeta?.nickname || '인하학우',
    major: fallbackMeta?.major || '컴퓨터정보공학과',
    student_year: fallbackMeta?.student_year || '24학번',
    preferred_spot: fallbackMeta?.preferred_spot || '인하공전 7호관 앞',
    manner_temp: 36.5,
  };

  if (!error) {
    const { data: inserted } = await supabase
      .from('profiles')
      .upsert(newProfile, { onConflict: 'id' })
      .select()
      .maybeSingle();

    if (inserted) {
      writeLocal(LS_KEYS.PROFILE, inserted);
      return inserted as StudentProfile;
    }
  }

  const cached = readLocal<StudentProfile | null>(LS_KEYS.PROFILE, null);
  if (cached && cached.id === userId) return cached;
  writeLocal(LS_KEYS.PROFILE, newProfile);
  return newProfile;
}

export async function updateStudentProfile(profile: StudentProfile): Promise<{
  profile: StudentProfile;
  syncedToSupabase: boolean;
}> {
  writeLocal(LS_KEYS.PROFILE, profile);

  await supabase.auth.updateUser({
    data: {
      nickname: profile.nickname,
      major: profile.major,
      student_year: profile.student_year,
      preferred_spot: profile.preferred_spot,
    },
  });

  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: profile.id,
        email: profile.email,
        nickname: profile.nickname,
        major: profile.major,
        student_year: profile.student_year,
        preferred_spot: profile.preferred_spot,
        manner_temp: profile.manner_temp,
      },
      { onConflict: 'id' }
    )
    .select()
    .maybeSingle();

  if (!error && data) {
    return { profile: data as StudentProfile, syncedToSupabase: true };
  }
  return { profile, syncedToSupabase: false };
}

export async function uploadListingImage(file: File, userId: string): Promise<string> {
  const safeExt = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
  const filePath = `${userId}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from('listing-images')
    .upload(filePath, file, { upsert: false });

  if (!uploadError) {
    const { data } = supabase.storage.from('listing-images').getPublicUrl(filePath);
    if (data?.publicUrl) return data.publicUrl;
  }

  // Fallback: compress client-side to Data URL so image preview & local persistence always work
  return compressImageToDataUrl(file);
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export interface CreateListingPayload {
  seller: StudentProfile;
  title: string;
  category: Exclude<ListingCategory, '전체'>;
  price: number;
  is_free: boolean;
  is_negotiable: boolean;
  condition: ItemCondition;
  location: string;
  description: string;
  images: string[];
}

export async function createListing(payload: CreateListingPayload): Promise<{
  listing: Listing;
  syncedToSupabase: boolean;
}> {
  const rowToInsert = {
    seller_id: payload.seller.id,
    title: payload.title,
    category: payload.category,
    price: payload.is_free ? 0 : payload.price,
    is_free: payload.is_free,
    is_negotiable: payload.is_negotiable,
    condition: payload.condition,
    location: payload.location,
    description: payload.description,
    images: payload.images,
    status: '판매중' as ListingStatus,
  };

  if (payload.seller.id !== 'guest-user') {
    const { data, error } = await supabase
      .from('listings')
      .insert(rowToInsert)
      .select()
      .maybeSingle();

    if (!error && data) {
      return {
        listing: {
          ...(data as Listing),
          seller: payload.seller,
        },
        syncedToSupabase: true,
      };
    }
  }

  const localListing: Listing = {
    id: `local-${Date.now()}`,
    ...rowToInsert,
    view_count: 1,
    like_count: 0,
    chat_count: 0,
    created_at: new Date().toISOString(),
    seller: payload.seller,
  };

  const existing = readLocal<Listing[]>(LS_KEYS.LISTINGS, []);
  writeLocal(LS_KEYS.LISTINGS, [localListing, ...existing]);
  return { listing: localListing, syncedToSupabase: false };
}

export async function updateListing(
  listingId: string,
  updates: Partial<Pick<Listing, 'title' | 'category' | 'price' | 'is_free' | 'is_negotiable' | 'condition' | 'location' | 'description' | 'images' | 'status'>>
): Promise<{ syncedToSupabase: boolean }> {
  if (!listingId.startsWith('seed-') && !listingId.startsWith('local-')) {
    const { error } = await supabase
      .from('listings')
      .update(updates)
      .eq('id', listingId);
    if (!error) return { syncedToSupabase: true };
  }

  const local = readLocal<Listing[]>(LS_KEYS.LISTINGS, []);
  const updated = local.map((item) => (item.id === listingId ? { ...item, ...updates } : item));
  writeLocal(LS_KEYS.LISTINGS, updated);
  return { syncedToSupabase: false };
}

export async function deleteListing(listingId: string): Promise<{ syncedToSupabase: boolean }> {
  if (!listingId.startsWith('seed-') && !listingId.startsWith('local-')) {
    const { error } = await supabase.from('listings').delete().eq('id', listingId);
    if (!error) return { syncedToSupabase: true };
  }

  const local = readLocal<Listing[]>(LS_KEYS.LISTINGS, []);
  writeLocal(
    LS_KEYS.LISTINGS,
    local.filter((item) => item.id !== listingId)
  );
  return { syncedToSupabase: false };
}

export async function fetchFavorites(userId: string): Promise<string[]> {
  if (userId !== 'guest-user') {
    const { data, error } = await supabase
      .from('favorites')
      .select('listing_id')
      .eq('user_id', userId);
    if (!error && Array.isArray(data)) {
      return data.map((r) => String(r.listing_id));
    }
  }
  return readLocal<string[]>(LS_KEYS.FAVORITES, ['seed-listing-1']);
}

export async function toggleFavorite(
  userId: string,
  listingId: string,
  currentlyLiked: boolean
): Promise<string[]> {
  if (userId !== 'guest-user' && !listingId.startsWith('seed-') && !listingId.startsWith('local-')) {
    if (currentlyLiked) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('listing_id', listingId);
    } else {
      await supabase
        .from('favorites')
        .upsert({ user_id: userId, listing_id: listingId }, { onConflict: 'user_id,listing_id' });
    }
  }

  const prev = readLocal<string[]>(LS_KEYS.FAVORITES, ['seed-listing-1']);
  const next = currentlyLiked
    ? prev.filter((id) => id !== listingId)
    : Array.from(new Set([...prev, listingId]));
  writeLocal(LS_KEYS.FAVORITES, next);
  return next;
}

export async function fetchChatRooms(
  userId: string,
  allListings: Listing[]
): Promise<ChatRoom[]> {
  if (userId !== 'guest-user') {
    const { data, error } = await supabase
      .from('chat_rooms')
      .select('*')
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order('last_message_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      const otherIds = Array.from(
        new Set(data.map((r) => (r.buyer_id === userId ? r.seller_id : r.buyer_id)))
      );
      const profileMap: Record<string, StudentProfile> = { ...SEED_PROFILES };
      if (otherIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('*')
          .in('id', otherIds);
        if (Array.isArray(profiles)) {
          profiles.forEach((p) => {
            profileMap[p.id] = p as StudentProfile;
          });
        }
      }

      return data.map((row) => {
        const counterpartId = row.buyer_id === userId ? row.seller_id : row.buyer_id;
        return {
          ...row,
          listing: allListings.find((l) => l.id === row.listing_id),
          counterpart: profileMap[counterpartId] || {
            id: counterpartId,
            nickname: '인하학우',
            major: '인하공업전문대학',
            student_year: '재학생',
            preferred_spot: '인하공전 7호관 앞',
            manner_temp: 36.5,
          },
        } as ChatRoom;
      });
    }
  }

  const localRooms = readLocal<ChatRoom[]>(LS_KEYS.ROOMS, SEED_CHAT_ROOMS);
  return localRooms.map((room) => ({
    ...room,
    listing: room.listing || allListings.find((l) => l.id === room.listing_id),
  }));
}

export async function createOrOpenChatRoom(
  buyer: StudentProfile,
  listing: Listing
): Promise<ChatRoom> {
  if (
    buyer.id !== 'guest-user' &&
    !listing.id.startsWith('seed-') &&
    !listing.id.startsWith('local-')
  ) {
    const { data: existing } = await supabase
      .from('chat_rooms')
      .select('*')
      .eq('listing_id', listing.id)
      .eq('buyer_id', buyer.id)
      .maybeSingle();

    if (existing) {
      return {
        ...(existing as ChatRoom),
        listing,
        counterpart: listing.seller,
      };
    }

    const { data: created, error } = await supabase
      .from('chat_rooms')
      .insert({
        listing_id: listing.id,
        buyer_id: buyer.id,
        seller_id: listing.seller_id,
        last_message: null,
        last_message_at: new Date().toISOString(),
      })
      .select()
      .maybeSingle();

    if (!error && created) {
      return {
        ...(created as ChatRoom),
        listing,
        counterpart: listing.seller,
      };
    }
  }

  const localRooms = readLocal<ChatRoom[]>(LS_KEYS.ROOMS, SEED_CHAT_ROOMS);
  const existingLocal = localRooms.find(
    (r) => r.listing_id === listing.id && r.buyer_id === buyer.id
  );
  if (existingLocal) {
    return { ...existingLocal, listing, counterpart: listing.seller };
  }

  const newRoom: ChatRoom = {
    id: `local-room-${Date.now()}`,
    listing_id: listing.id,
    buyer_id: buyer.id,
    seller_id: listing.seller_id,
    last_message: '채팅방이 개설되었습니다.',
    last_message_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    listing,
    counterpart: listing.seller || SEED_PROFILES['seed-seller-1'],
    unread_count: 0,
  };
  writeLocal(LS_KEYS.ROOMS, [newRoom, ...localRooms]);
  return newRoom;
}

export async function fetchMessages(roomId: string): Promise<ChatMessage[]> {
  if (!roomId.startsWith('seed-') && !roomId.startsWith('local-')) {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true });
    if (!error && Array.isArray(data)) {
      return data as ChatMessage[];
    }
  }

  const all = readLocal<Record<string, ChatMessage[]>>(LS_KEYS.MESSAGES, SEED_MESSAGES);
  return all[roomId] || [];
}

export async function sendChatMessage(
  roomId: string,
  senderId: string,
  content: string
): Promise<ChatMessage> {
  const trimmed = content.trim();
  if (!roomId.startsWith('seed-') && !roomId.startsWith('local-') && senderId !== 'guest-user') {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        room_id: roomId,
        sender_id: senderId,
        content: trimmed,
      })
      .select()
      .maybeSingle();

    if (!error && data) {
      await supabase
        .from('chat_rooms')
        .update({
          last_message: trimmed,
          last_message_at: new Date().toISOString(),
        })
        .eq('id', roomId);
      return data as ChatMessage;
    }
  }

  const msg: ChatMessage = {
    id: `local-msg-${Date.now()}`,
    room_id: roomId,
    sender_id: senderId,
    content: trimmed,
    created_at: new Date().toISOString(),
  };

  const all = readLocal<Record<string, ChatMessage[]>>(LS_KEYS.MESSAGES, SEED_MESSAGES);
  const nextMsgs = [...(all[roomId] || []), msg];
  writeLocal(LS_KEYS.MESSAGES, { ...all, [roomId]: nextMsgs });

  const localRooms = readLocal<ChatRoom[]>(LS_KEYS.ROOMS, SEED_CHAT_ROOMS);
  const updatedRooms = localRooms.map((r) =>
    r.id === roomId
      ? { ...r, last_message: trimmed, last_message_at: msg.created_at }
      : r
  );
  writeLocal(LS_KEYS.ROOMS, updatedRooms);

  return msg;
}
