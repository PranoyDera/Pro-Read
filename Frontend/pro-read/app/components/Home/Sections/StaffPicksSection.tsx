"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowUpRight, BookOpen, Clock, Quote } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { getStaffPicks, StaffPickStoryItem } from "@/app/Service/StaffpicksService";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800";

function stripHtml(html: string = ""): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

interface StaffPickCardProps {
  pick: StaffPickStoryItem;
}

export function StaffPickCard({ pick }: StaffPickCardProps) {
  const coverUrl = pick.cover_image_src || pick.cover_pic || FALLBACK_COVER;
  const rawText =
    pick.summary ||
    pick.story_description ||
    "A captivating journey crafted with remarkable storytelling depth and memorable prose.";
  const summaryText = stripHtml(rawText);
  const editorOrAuthor = pick.editor || pick.author_name || "Sanctuary Curators";
  const badgeLabel = pick.badge || "Editor's Choice";

  return (
    <Link
      href={`/readStory/${pick.story_id}`}
      className="group relative block focus:outline-none"
    >
      <article className="relative flex flex-col sm:flex-row items-start sm:items-stretch gap-4 sm:gap-5 rounded-[5px] border border-white/10 bg-gradient-to-br from-[#161f36]/80 via-[#131b2e]/90 to-[#0e1526] p-4.5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/40 hover:shadow-[0_18px_40px_rgba(79,70,229,0.22)] hover:bg-[#18233e]">
        {/* Story Book Cover Container with 3D shadow & hover tilt */}
        <div className="relative shrink-0 w-28 sm:w-[124px] self-center sm:self-auto aspect-[0.72] overflow-hidden rounded-[5px] border border-white/15 bg-[#1a233a] shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-[1.03] group-hover:shadow-[0_16px_36px_rgba(79,70,229,0.3)]">
          <Image
            src={coverUrl}
            alt={pick.title}
            fill
            className="object-cover object-center"
            sizes="(max-width: 640px) 120px, 140px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 opacity-70" />

          {/* Spine subtle shadow illusion */}
          <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/40 to-transparent" />
        </div>

        {/* Content Details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between space-y-3 sm:py-0.5">
          <div>
            {/* Header: Badge & Arrow link indicator */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-indigo-300 uppercase backdrop-blur-md">
                <Sparkles className="size-2.5 text-indigo-400" />
                {badgeLabel}
              </span>

              <div className="flex size-6 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-400 transition-all duration-300 group-hover:border-indigo-400 group-hover:bg-indigo-600 group-hover:text-white">
                <ArrowUpRight className="size-3.5" />
              </div>
            </div>

            {/* Title */}
            <h3 className="mt-2 line-clamp-1 text-lg sm:text-xl font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-indigo-200">
              {pick.title}
            </h3>

            {/* Story Meta Tags: Genre & Read Time */}
            <div className="mt-1 flex items-center gap-2.5 text-[11px] font-medium text-slate-400">
              {pick.genre && (
                <span className="flex items-center gap-1 text-indigo-300/90">
                  <BookOpen className="size-3 text-indigo-400" />
                  {pick.genre}
                </span>
              )}
              {pick.genre && pick.read_time && <span>•</span>}
              {pick.read_time && (
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="size-3 text-slate-400" />
                  {pick.read_time}
                </span>
              )}
            </div>

            {/* Quote summary */}
            <div className="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-slate-300/85 italic">
              <Quote className="mt-0.5 size-3 shrink-0 rotate-180 text-indigo-400/60" />
              <p className="line-clamp-2">
                {summaryText}
              </p>
            </div>
          </div>

          {/* Author / Editor Info Footer */}
          <div className="flex items-center justify-between border-t border-white/5 pt-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              {pick.author_avatar ? (
                <div className="relative size-5 overflow-hidden rounded-full border border-white/20 shadow-xs">
                  <Image
                    src={pick.author_avatar}
                    alt={editorOrAuthor}
                    fill
                    className="object-cover"
                    sizes="20px"
                  />
                </div>
              ) : (
                <div className="flex size-5 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-[10px] font-bold text-white shadow-xs">
                  {editorOrAuthor.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="font-medium text-slate-300 truncate max-w-[140px] sm:max-w-[180px]">
                {editorOrAuthor}
              </span>
            </div>

            <span className="text-[11px] text-indigo-300/80 font-medium group-hover:text-indigo-200 transition-colors">
              Read Now →
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

function StaffPickSkeleton() {
  return (
    <div className="relative flex flex-col sm:flex-row items-stretch gap-4 rounded-[20px] border border-white/8 bg-white/[0.03] p-4.5 animate-pulse">
      <div className="shrink-0 w-full sm:w-[130px] aspect-[0.74] rounded-[14px] bg-white/10" />
      <div className="flex-1 space-y-3 pt-1">
        <div className="flex justify-between items-center">
          <div className="h-5 w-36 rounded bg-white/10" />
          <div className="h-5 w-20 rounded-full bg-white/10" />
        </div>
        <div className="h-3.5 w-full rounded bg-white/10" />
        <div className="h-3.5 w-4/5 rounded bg-white/10" />
        <div className="flex items-center gap-3 pt-3">
          <div className="size-6 rounded-full bg-white/10" />
          <div className="h-3 w-24 rounded bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export default function StaffPicksSection() {
  const [picks, setPicks] = useState<StaffPickStoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const fetchPicks = async () => {
      try {
        const res = await getStaffPicks();
        if (isMounted && res?.staffPicks) {
          setPicks(res.staffPicks);
        }
      } catch (error) {
        console.error("Failed to load staff picks:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchPicks();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isLoading && picks.length === 0) {
    return null;
  }

  return (
    <section className="relative overflow-hidden p-6">
      {/* Decorative ambient glowing backdrops */}
      <div className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-purple-500/10 blur-[100px]" />

      <SectionHeading
        title="Staff Picks"
        description="Handpicked literary works recommended by our editorial team."
        icon={<Sparkles className="mt-1 size-5 text-indigo-400" />}
      />

      <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-2">
        {isLoading
          ? Array.from({ length: 2 }).map((_, idx) => (
              <StaffPickSkeleton key={idx} />
            ))
          : picks.map((pick) => (
              <StaffPickCard
                key={pick.staff_pick_id || pick.story_id}
                pick={pick}
              />
            ))}
      </div>
    </section>
  );
}
