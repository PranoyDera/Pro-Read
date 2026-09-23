"use client";

import React, { useEffect, useState } from "react";
import { TrendingUp, Flame } from "lucide-react";

import SectionHeading from "./SectionHeading";
import TrendingStoryCard from "./TrendingStoryCard";
import { getTopStories, StoryItem } from "@/app/Service/StoryService";

export default function TrendingSection() {
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const fetchTrending = async () => {
      try {
        const res = await getTopStories();
        if (isMounted && res?.stories) {
          setStories(res.stories);
        }
      } catch (error) {
        console.error("Failed to load trending stories:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchTrending();

    return () => {
      isMounted = false;
    };
  }, []);

  const fallbackCovers = [
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1532012164546-f432f2e3dd45?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=800",
  ];

  if (!isLoading && stories.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6 p-6">
      <SectionHeading
        title="Trending in the Sanctuary"
        description="Most read stories across the community."
        icon={<TrendingUp className="mt-1 size-5 text-indigo-300" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[0.74] w-full rounded-[24px] border border-white/5 bg-[#121721]/60 animate-pulse p-2.5"
              />
            ))
          : stories.map((story, index) => {
              const cover =
                story.cover_pic ||
                fallbackCovers[index % fallbackCovers.length];

              // Show badge for top items
              let badge: string | undefined;
              if (index === 0) {
                badge = "Hot";
              } else if (index === 1) {
                badge = "Top Pick";
              } else if ((story as any).reads_in_window > 0) {
                badge = `${(story as any).reads_in_window} Reads`;
              }

              // Calculated / formatted rating from likes & reads
              const reads = story.reads_count || 0;
              const likes = story.likes_count || 0;
              const ratingVal =
                reads > 0
                  ? (4.5 + Math.min(0.5, (likes / Math.max(reads, 1)) * 0.5)).toFixed(1)
                  : "4.8";

              return (
                <TrendingStoryCard
                  key={story.id}
                  title={story.title}
                  author={story.author_name || "Unknown Author"}
                  duration={story.read_time || "5 min read"}
                  rating={ratingVal}
                  badge={badge}
                  accent="text-amber-200"
                  coverImageSrc={cover}
                  coverImageAlt={story.title}
                  href={`/readStory/${story.id}`}
                />
              );
            })}
      </div>
    </section>
  );
}
