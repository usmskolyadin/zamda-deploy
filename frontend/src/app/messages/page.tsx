"use client"

import { avatarSrc } from "@/src/shared/ui/avatar-src";
import Link from "next/link";
import Image from "next/image";
import { FaArrowRight, FaStar } from "react-icons/fa";
import { useEffect, useMemo, useState } from "react";
import { apiFetchAuth } from "@/src/shared/api/auth";
import { useAuth } from "@/src/features/context/auth-context";
import Sidebar from "@/src/widgets/sidebar";
import { useAds } from "@/src/features/hooks/use-ad";
import { AdBanner } from "@/src/widgets/ad";
import { formatDate } from "@/src/features/formatters/format-date";
import LoadingScreen from '@/src/components/LoadingScreen';
import SwipeChatItem from "@/src/widgets/swap-chat-item";


type UserProfile = { avatar?: string | null; city?: string };
type Owner = { id: number; username: string; first_name: string; last_name: string; email: string; profile: UserProfile };

type Chat = {
  id: number;
  ad: number;
  ad_title: string;
  buyer: Owner;
  seller: Owner;
  created_at: string;
  unread_count: number;
  messages: { id: number; text: string; created_at: string; sender: number; is_read: boolean }[];
};

export default function Chats() {
  const { accessToken, user } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const { advs } = useAds("messages")

  useEffect(() => {
    if (!accessToken) return;
    (async () => {
      try {
        const data = await apiFetchAuth<{ results: Chat[]; next: string | null }>(
          "/api/chats/?page=1"
        );
        setChats(data.results);
        setHasNext(Boolean(data.next));
        setPage(1);
      } finally {
        setLoading(false);
      }
    })();
  }, [accessToken]);

  const loadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const data = await apiFetchAuth<{ results: Chat[]; next: string | null }>(
        `/api/chats/?page=${nextPage}`
      );
      setChats((prev) => [...prev, ...data.results]);
      setHasNext(Boolean(data.next));
      setPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  };

const items = useMemo(() => {
  return chats
    .filter((c) => (c.messages?.length ?? 0) > 0) // ❗ важно
    .map((c) => ({
      ...c,
      last: c.messages?.[c.messages.length - 1],
      unread: c.unread_count,
    }))
    .sort((a, b) => {
      const at = a.last ? new Date(a.last.created_at).getTime() : 0;
      const bt = b.last ? new Date(b.last.created_at).getTime() : 0;
      return bt - at;
    });
}, [chats]);


const getChatPartner = (chat: Chat, userId?: number) => {
  if (!userId) return chat.buyer;

  return chat.buyer.id === userId ? chat.seller : chat.buyer;
};

if (!accessToken) {
  return (
    <div className="w-screen h-screen flex items-center justify-center bg-white">
      <p className="text-xl text-black">Login to messages</p>
    </div>
  );
}

if (loading) return <LoadingScreen />;

  return (
    <div className=" w-full">
      <section className="bg-white pb-16 pt-6 px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="max-w-screen-xl lg:flex mx-auto px-4 sm:px-6 lg:px-12">
          <Sidebar/>
          <div className=" lg:w-3/4 lg:ml-10 min-w-0">
            <div className="hidden lg:block">
              <AdBanner ads={advs} height={300} />
            </div>
            <div className="lg:flex">
                <h1 className="w-2/3 text-black font-bold lg:text-4xl text-3xl lg:py-4 lg:py-1 py-4">Messages</h1>
            </div>

                <div>
            </div>
            <div className="flex flex-col min-h-screen">
            {items.map((c) => {
              const partner = getChatPartner(c, user?.id);
              const last = c.last;

              return (
                <SwipeChatItem
              onDelete={async () => {
                const ok = confirm("Удалить чат?");
                if (!ok) throw new Error("cancel");

                await apiFetchAuth(`/api/chats/${c.id}/block/`, {
                  method: "POST",
                });

                setChats(prev =>
                  prev.filter(chat => chat.id !== c.id)
                );
              }}
            >
                <Link key={c.id} href={`/messages/${c.id}`} className="block">
            <div
              className={`
                flex relative flex-col sm:flex-row sm:items-center sm:justify-between
                gap-2 sm:gap-0
                rounded-2xl sm:rounded-3xl
                p-3 sm:p-5
                border
                transition
                ${
                  c.unread > 0
                    ? "border-blue-200 border-l-4 border-l-blue-600 bg-blue-50 hover:bg-blue-100 hover:shadow-md"
                    : "border-gray-200 bg-gray-100 hover:bg-gray-200 hover:shadow-md"
                }
              `}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <img
                  src={avatarSrc(partner.profile?.avatar)}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-gray-200 flex-shrink-0"
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-black font-semibold truncate">
                      {partner.first_name} {partner.last_name}
                    </div>

                    <span className="text-[11px] text-gray-400 whitespace-nowrap sm:hidden">
                      {last?.created_at ? formatDate(last.created_at) : ""}
                    </span>
                  </div>

                  <div className="text-gray-400 text-xs truncate">
                    {c.ad_title}
                  </div>

                  <div className={`text-sm truncate ${c.unread > 0 ? "text-black font-semibold" : "text-gray-600"}`}>
                    {last?.text || "No messages yet"}
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex flex-col items-end gap-2">
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {last?.created_at ? formatDate(last.created_at) : ""}
                </span>

                {c.unread > 0 && (
                  <div className="min-w-6 h-6 px-2 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                    {c.unread}
                  </div>
                )}
              </div>

              {c.unread > 0 && (
                <div className="sm:hidden absolute right-5 top-8 min-w-5 h-5 px-1.5 bg-blue-600 text-white text-[10px] rounded-full flex items-center justify-center">
                  {c.unread}
                </div>
              )}
            </div>
                </Link>
            </SwipeChatItem>
              );
            })}

            {items.length === 0 && (
              <div className="text-gray-500">You don't have messages</div>
            )}

            {hasNext && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="cursor-pointer px-6 py-3 rounded-3xl bg-[#2AAEF7] text-white font-medium hover:bg-blue-500 transition disabled:opacity-50"
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}

            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
