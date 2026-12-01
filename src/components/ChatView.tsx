import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { QUICK_CHAT_PHRASES } from '../constants/inhaData';
import { fetchMessages, sendChatMessage } from '../services/marketService';
import { ChatMessage, ChatRoom, Listing, ListingStatus, StudentProfile } from '../types';
import { formatChatTime, formatPrice, formatRelativeTime } from '../utils/formatters';
import { ItemThumbnail } from './ItemThumbnail';

interface ChatViewProps {
  currentUser: StudentProfile;
  rooms: ChatRoom[];
  activeRoomId: string | null;
  onSelectRoom: (roomId: string | null) => void;
  onUpdateRoomPreview: (roomId: string, lastMessage: string, timestamp: string) => void;
  onOpenListing: (listing: Listing) => void;
  onChangeListingStatus: (listingId: string, status: ListingStatus) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  currentUser,
  rooms,
  activeRoomId,
  onSelectRoom,
  onUpdateRoomPreview,
  onOpenListing,
  onChangeListingStatus,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || null;

  useEffect(() => {
    if (!activeRoom) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    setLoadingMessages(true);
    fetchMessages(activeRoom.id).then((list) => {
      if (!cancelled) {
        setMessages(list);
        setLoadingMessages(false);
      }
    });

    if (!activeRoom.id.startsWith('seed-') && !activeRoom.id.startsWith('local-')) {
      const channel = supabase
        .channel(`room:${activeRoom.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `room_id=eq.${activeRoom.id}`,
          },
          (payload) => {
            const incoming = payload.new as ChatMessage;
            setMessages((prev) => {
              if (prev.some((m) => m.id === incoming.id)) return prev;
              return [...prev, incoming];
            });
            onUpdateRoomPreview(activeRoom.id, incoming.content, incoming.created_at);
          }
        )
        .subscribe();

      return () => {
        cancelled = true;
        supabase.removeChannel(channel);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [activeRoom?.id]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (textToSend?: string) => {
    const content = (textToSend ?? draft).trim();
    if (!content || !activeRoom || sending) return;

    setSending(true);
    if (!textToSend) setDraft('');
    try {
      const created = await sendChatMessage(activeRoom.id, currentUser.id, content);
      setMessages((prev) => {
        if (prev.some((m) => m.id === created.id)) return prev;
        return [...prev, created];
      });
      onUpdateRoomPreview(activeRoom.id, created.content, created.created_at);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-3.5rem-4rem)] md:h-[calc(100vh-4rem)] flex flex-col md:p-6">
      <div className="flex-1 bg-white md:rounded-2xl md:border md:border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left: Chat Room List */}
        <div
          className={`md:col-span-5 lg:col-span-4 border-r border-slate-200 flex flex-col ${
            activeRoom ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h1 className="text-base font-bold text-slate-900">캠퍼스 채팅</h1>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              대화 {rooms.length}
            </span>
          </div>

          {rooms.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MessageSquare className="w-10 h-10 text-slate-300" strokeWidth={1.5} />
              <p className="text-sm font-semibold text-slate-700">진행 중인 채팅이 없어요</p>
              <p className="text-xs text-slate-500">
                관심 있는 상품 상세 페이지에서 판매자와 채팅을 시작해 보세요.
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {rooms.map((room) => {
                const isSelected = room.id === activeRoom?.id;
                const counterpartName = room.counterpart?.nickname || '인하학우';
                const majorInfo = room.counterpart?.major || '';

                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => onSelectRoom(room.id)}
                    className={`w-full p-4 flex items-center gap-3 text-left transition-colors hover:bg-slate-50 ${
                      isSelected ? 'bg-blue-50/60' : ''
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                      <ItemThumbnail
                        src={room.listing?.images?.[0]}
                        alt={room.listing?.title || '상품'}
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {counterpartName}
                          {majorInfo && (
                            <span className="ml-1.5 text-xs font-normal text-slate-500">
                              {majorInfo}
                            </span>
                          )}
                        </p>
                        <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                          {formatRelativeTime(room.last_message_at)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate">
                        {room.last_message || '대화를 시작해 보세요.'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Active Conversation */}
        <div
          className={`md:col-span-7 lg:col-span-8 flex flex-col bg-slate-50/40 ${
            activeRoom ? 'flex' : 'hidden md:flex'
          }`}
        >
          {!activeRoom ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
              <MessageSquare className="w-10 h-10 text-slate-300" strokeWidth={1.5} />
              <p className="text-sm font-semibold text-slate-700">채팅방을 선택해 주세요</p>
              <p className="text-xs text-slate-500">
                왼쪽 목록에서 학우와의 거래 대화를 이어갈 수 있습니다.
              </p>
            </div>
          ) : (
            <>
              {/* Room Header */}
              <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectRoom(null)}
                    aria-label="채팅 목록으로"
                    className="md:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-slate-700"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {activeRoom.counterpart?.nickname || '인하학우'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {activeRoom.counterpart?.major} · {activeRoom.counterpart?.student_year}
                    </p>
                  </div>
                </div>

                {activeRoom.listing && activeRoom.seller_id === currentUser.id && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeListingStatus(
                        activeRoom.listing!.id,
                        activeRoom.listing!.status === '거래완료' ? '판매중' : '거래완료'
                      )
                    }
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#005BAC]" />
                    <span>
                      {activeRoom.listing.status === '거래완료' ? '거래완료 취소' : '거래완료 처리'}
                    </span>
                  </button>
                )}
              </div>

              {/* Pinned Listing Summary */}
              {activeRoom.listing && (
                <button
                  type="button"
                  onClick={() => onOpenListing(activeRoom.listing!)}
                  className="bg-white border-b border-slate-200/80 px-4 py-2.5 flex items-center gap-3 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    <ItemThumbnail
                      src={activeRoom.listing.images[0]}
                      alt={activeRoom.listing.title}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {activeRoom.listing.title}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {formatPrice(activeRoom.listing.price, activeRoom.listing.is_free)} ·{' '}
                      {activeRoom.listing.status}
                    </p>
                  </div>
                </button>
              )}

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loadingMessages ? (
                  <div className="text-center py-8 text-xs text-slate-400">대화 불러오는 중...</div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.sender_id === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        {isMine && (
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {formatChatTime(msg.created_at)}
                          </span>
                        )}
                        <div
                          className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-[#005BAC] text-white rounded-br-sm'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                          }`}
                        >
                          {msg.content}
                        </div>
                        {!isMine && (
                          <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                            {formatChatTime(msg.created_at)}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={scrollEndRef} />
              </div>

              {/* Quick Campus Meetup Phrases */}
              <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {QUICK_CHAT_PHRASES.map((phrase, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(phrase)}
                    className="min-h-[34px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {phrase}
                  </button>
                ))}
              </div>

              {/* Message Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="bg-white border-t border-slate-200 p-3 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="메시지를 입력하세요..."
                  className="flex-1 h-11 px-4 rounded-xl bg-slate-100 border border-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#005BAC]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label="전송"
                  className="w-11 h-11 rounded-xl bg-[#005BAC] hover:bg-[#004687] disabled:bg-slate-200 text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
