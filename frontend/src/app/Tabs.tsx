"use client";

import { useEffect, useRef, useState } from "react";
import ProductCard from "./ProductCard";
import { getHomepageAds } from "@/src/entities/advertisment/api/get-ads";
import { Advertisement, PaginatedResponse } from "../entities/advertisment/model/types";
import { apiFetchAuth } from "../shared/api/auth.client";
import { useAuth } from "../features/context/auth-context";

const tabs = [
  { id: "recommendations", label: "Recommendations" },
  { id: "favorites", label: "Favorites" },
  { id: "recent", label: "Recently Viewed" },
];

export default function TabsExample({
  initialAds,
}: {
  initialAds: PaginatedResponse<Advertisement> | null;
}) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(Boolean(initialAds?.next));
  const useInitialAds = useRef(initialAds !== null);

  const [activeTab, setActiveTab] = useState("recommendations");
  const [ads, setAds] = useState<Advertisement[]>(initialAds?.results ?? []);
  const [likedAds, setLikedAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(initialAds === null);


  useEffect(() => {
    if (!user) return;

    const fetchLikedAds = async () => {
      try {
        const res = await apiFetchAuth<{ results?: Advertisement[] }>(`/api/ads/liked/?status=active`);
        const adsData = res.results ?? (Array.isArray(res) ? res : []);
        setLikedAds(adsData);
      } catch (e) {
        console.error("Error loading liked ads:", e);
      }
    };

    fetchLikedAds();
  }, [user]);

  const fetchAdsByTab = async (pageNum = 1) => {
    setLoading(true);

    try {
      const data = await getHomepageAds(pageNum);

      // Pinned ads are already ordered first by the backend across the
      // whole result set (not just within a page), so no client-side
      // re-sort is needed here.
      setAds(prev =>
        pageNum === 1
          ? data.results
          : [...prev, ...data.results]
      );

      setHasNext(Boolean(data.next));
    } catch (e) {
      console.error("API error:", e);
      setAds([]);
      setHasNext(false);
    } finally {
      setLoading(false);
    }
  };

  // Favorites is rendered straight from likedAds (fetched separately above) -
  // it never needs its own network call, so it must not be in this effect's
  // deps either: that was the bug (likedAds arriving after mount re-triggered
  // this effect and re-fetched "recommendations"/"recent" a second time).
  useEffect(() => {
    setPage(1);
    if (activeTab === "favorites" || useInitialAds.current) return;
    fetchAdsByTab(1);
  }, [activeTab]);

  const displayedAds = activeTab === "favorites" ? likedAds : ads;
  const isLoading = activeTab === "favorites" ? false : loading;

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchAdsByTab(nextPage);
  };


  return (
    <div className="max-w-screen-xl mx-auto py-6 flex flex-col items-center">
      <div className="flex lg:flex-row flex-col justify-center lg:space-x-8 lg:border-b border-gray-300">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              if (tab.id === activeTab) return;
              useInitialAds.current = false;
              setActiveTab(tab.id);
            }}
            className={`lg:m-0 lg:p-3 m-2 lg:text-xl text-lg cursor-pointer font-medium ${
              activeTab === tab.id
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4 w-full">
        {isLoading ? (
          <div className="grid lg:grid-cols-4 gap-4 mt-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCard key={i} loading />
            ))}
          </div>
        ) : displayedAds.length ? (
          <div className="grid lg:grid-cols-4 grid-cols-2 gap-4 mt-6">
            {displayedAds.map((ad) => (
              <ProductCard key={ad.id} ad={ad} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-6">No ads found.</p>
        )}
        {!isLoading && hasNext && activeTab !== "favorites" && (
          <div className="flex justify-center mt-8">
            <button
              onClick={loadMore}
              className="cursor-pointer px-6 py-3 rounded-3xl bg-[#2AAEF7] text-white font-medium hover:bg-blue-500 transition"
            >
              Load more
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
