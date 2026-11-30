"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [nextPage, setNextPage] = useState(initialAds ? (initialAds.next ? 2 : null) : 1);
  const sentinel = useRef<HTMLDivElement>(null);
  const requestInFlight = useRef(false);

  const [activeTab, setActiveTab] = useState("recommendations");
  const [ads, setAds] = useState<Advertisement[]>(initialAds?.results ?? []);
  const [likedAds, setLikedAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(initialAds === null);
  const [loadError, setLoadError] = useState(false);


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

  const loadNextPage = useCallback(async () => {
    if (nextPage === null || requestInFlight.current) return;

    requestInFlight.current = true;
    setLoading(true);
    setLoadError(false);

    try {
      const data = await getHomepageAds(nextPage);

      setAds(previous => {
        const loadedIds = new Set(previous.map(ad => ad.id));
        return [...previous, ...data.results.filter(ad => !loadedIds.has(ad.id))];
      });
      setNextPage(data.next ? nextPage + 1 : null);
    } catch (e) {
      console.error("API error:", e);
      setLoadError(true);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, [nextPage]);

  useEffect(() => {
    if (nextPage === 1 && activeTab !== "favorites" && !loadError) {
      void loadNextPage();
    }
  }, [activeTab, loadError, loadNextPage, nextPage]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || loading || loadError) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void loadNextPage();
    }, { rootMargin: "0px 0px 300px 0px" });
    observer.observe(target);
    return () => observer.disconnect();
  }, [activeTab, loading, loadError, loadNextPage]);

  const displayedAds = activeTab === "favorites" ? likedAds : ads;
  const isLoading = activeTab !== "favorites" && loading;
  const showLoadError = activeTab !== "favorites" && loadError;

  return (
    <div className="max-w-screen-xl mx-auto py-6 flex flex-col items-center">
      <div className="flex lg:flex-row flex-col justify-center lg:space-x-8 lg:border-b border-gray-300">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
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
        {isLoading && !displayedAds.length ? (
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
        ) : !showLoadError && (
          <p className="text-center text-gray-500 mt-6">No ads found.</p>
        )}
        {activeTab !== "favorites" && nextPage !== null && (
          <>
            <div ref={sentinel} className="h-px" aria-hidden="true" />
            {isLoading && displayedAds.length > 0 && (
              <p role="status" className="mt-4 text-center text-gray-500">Loading ads…</p>
            )}
            {showLoadError && (
              <p className="mt-4 text-center text-gray-600">
                Could not load ads.{" "}
                <button type="button" className="underline" onClick={loadNextPage}>
                  Try again
                </button>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
