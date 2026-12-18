"use client";

import { useEffect, useState } from "react";
import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";
import { getTopGenres, type GenreItem } from "@/app/Service/GenreService";
import CuratedInbox from "./CuratedInbox";
import HeroSpotlight from "./HeroSpotlight";
import MonthlyPicks from "./MonthlyPicks";
import NewArrivals from "./NewArrivals";
import RisingThemes from "./RisingThemes";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1492724441997-5dc865305da7";

const FALLBACK_THEME_IMAGES = [
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
  "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
  "https://images.unsplash.com/photo-1518779578993-ec3579fee39f",
];

export default function DiscoverComponent() {
  const [topGenres, setTopGenres] = useState<GenreItem[]>([]);
  const [newArrivals, setNewArrivals] = useState<
    {
      title: string;
      category: string;
      published: string;
      description: string;
      author: string;
      image: string;
    }[]
  >([]);

  useEffect(() => {
    let isMounted = true;
    axiosInstance
      .get<{ stories: any[] }>(API_ENDPOINTS.stories.newest)
      .then((res) => {
        if (!isMounted) return;
        const mapped = (res.data?.stories || []).map((s) => ({
          title: s.title || "Untitled Story",
          category: s.genre || "General",
          published: s.created_at
            ? new Date(s.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "Recently",
          description: s.description || "",
          author: s.author_name || "Unknown Author",
          image: s.cover_pic || FALLBACK_COVER,
        }));
        setNewArrivals(mapped);
      })
      .catch(() => {
        // Keep empty list on error
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    getTopGenres()
      .then((res) => {
        if (!isMounted) return;
        setTopGenres(res.genres || []);
      })
      .catch(() => {
        // Keep empty list on error
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const primaryGenre = topGenres[0];
  const secondaryGenres = topGenres.slice(1, 3);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white px-4 sm:px-6 py-6 sm:py-10">
      <div className="space-y-10 sm:space-y-16">
        <HeroSpotlight
          title="The Architect of Shadows"
          description="An immersive journey through the forgotten corridors of Neo-Victorian London. Discover why critics call it the most influential gothic mystery of the decade."
          image="https://lh3.googleusercontent.com/aida-public/AB6AXuAH7sVwJ9Fesw-_rd7gCJAh_tuMV4MCcThZQKRhfLon9t3yl9Qy7GMl0_7VmBB3UfKvPCs8cW3Ca4W4SfgkMfpv8ozfV1SIbswmIRMThH02LMI2xO9QS3gRrfdordisycBaxxg5YcB7GyjNRLVwh0VS28vyGaKlVCKzZktCbArrBYMTUGpqh8FSMicCLFd7KOlb-z_OrDHjRwSOxvvZISuYQ6ssr2YKFGBBa_UBTJ2kFq2WQmV3iBk2d6pTVpO2OBLuK25DS_n0e0d5"
          author="O.T.G.H Sard"
          genre="Dark Fiction"
          published="June 2024"
        />
        <MonthlyPicks />
        <RisingThemes
          mainTheme={{
            title: primaryGenre?.name || "Top Genre",
            description:
              primaryGenre?.description ||
              "Explore the most popular stories in this genre.",
            image: primaryGenre?.cover_pic || FALLBACK_THEME_IMAGES[0],
            tags: [
              `${primaryGenre?.stories_count ?? 0} ${
                (primaryGenre?.stories_count ?? 0) === 1 ? "Story" : "Stories"
              }`,
            ],
            subtitle: "",
          }}
          sideThemes={secondaryGenres.map((genre, index) => ({
            title: genre.name,
            subtitle: `${genre.stories_count ?? 0} ${
              (genre.stories_count ?? 0) === 1 ? "STORY" : "STORIES"
            }`,
            image:
              genre.cover_pic ||
              FALLBACK_THEME_IMAGES[(index + 1) % FALLBACK_THEME_IMAGES.length],
          }))}
        />
        <NewArrivals items={newArrivals} />
        <CuratedInbox/>
      </div>
    </div>
  );
}
