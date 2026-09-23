"use client";

import React, { useEffect, useState } from "react";
import SectionHeading from "./SectionHeading";
import CollectionCard from "./CollectionCard";
import {
  getCuratedCollection,
  CuratedSeriesItem,
} from "@/app/Service/CuratedCollectionService";

export default function CollectionSection() {
  const [collections, setCollections] = useState<CuratedSeriesItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const fetchCurated = async () => {
      try {
        const response = await getCuratedCollection();
        if (isMounted && response?.series) {
          setCollections(response.series);
        }
      } catch (error) {
        console.error("Failed to fetch curated collections:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchCurated();

    return () => {
      isMounted = false;
    };
  }, []);

  // Default placeholder covers if none provided
  const fallbackCovers = [
    "https://images.unsplash.com/photo-1532012164546-f432f2e3dd45?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=800",
  ];

  if (!isLoading && collections.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6 p-6">
      <SectionHeading
        title="Curated Collections"
        description="Thematic journeys handpicked by our editors."
        actionLabel="View all collections"
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 justify-items-center sm:justify-items-stretch">
        {isLoading
          ? Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[320px] w-full max-w-[380px] sm:max-w-none rounded-[8px] border border-white/5 bg-[#0b1329]/50 animate-pulse"
              />
            ))
          : collections.map((collection, index) => {
              const cover =
                collection.cover_pic ||
                fallbackCovers[index % fallbackCovers.length];
              const storyCount =
                Number(collection.stories_count) ||
                (Array.isArray(collection.stories) ? collection.stories.length : 0);

              return (
                <CollectionCard
                  key={collection.id}
                  title={collection.title}
                  imageSrc={cover}
                  imageAlt={collection.title}
                  itemCount={storyCount}
                  href={`/series/${collection.id}`}
                  className="w-full max-w-[380px] sm:max-w-none"
                />
              );
            })}
      </div>
    </section>
  );
}
