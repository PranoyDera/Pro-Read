"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { getAuthToken } from "@/app/api/api";
import {
  getReadingHistory,
  type HistoryResponse,
  type HistoryTimelineItem,
} from "@/app/Service/HistoryService";

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80";

function SectionHeading() {
  return (
    <div className="mb-8 sm:mb-14">
      <p className="text-[11px] uppercase tracking-[0.35em] text-indigo-300/70">
        The Curator
      </p>

      <h1
        style={{ fontFamily: '"Noto Sans", sans-serif' }}
        className="mt-3 sm:mt-5 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-white"
      >
        Your Literary Journey
      </h1>

      <p
        style={{ fontFamily: "Manrope, sans-serif" }}
        className="mt-4 max-w-2xl text-sm leading-7 text-slate-400"
      >
        Tracing the threads of thought through the volumes you’ve explored. A
        chronological tapestry of your intellectual pursuits.
      </p>
    </div>
  );
}

function TimelineDot() {
  return (
    <div className="absolute left-[-26px] sm:left-[-42px] top-8 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-indigo-400/40 bg-[#0B1020] shadow-[0_0_20px_rgba(99,102,241,0.45)]">
      <div className="h-2 w-2 rounded-full bg-indigo-300" />
    </div>
  );
}

function ReadingProgress({ value }: { value: number }) {
  return (
    <div className="mt-5">
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
        <div
          style={{ width: `${value}%` }}
          className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-purple-400 to-blue-400"
        />
      </div>
    </div>
  );
}

function HistoryCard({ item }: { item: HistoryTimelineItem }) {
  return (
    <div className="relative pl-6 sm:pl-10">
      <TimelineDot />

      <Link
        href={`/readStory/${item.id}`}
        className="group block relative overflow-hidden rounded-xl border border-white/5 bg-[#0b1019] p-4 sm:px-7 sm:py-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_20px_60px_rgba(0,0,0,0.55)] transition-all duration-300 hover:border-[#31456d]"
      >
        {/* SUBTLE GLOW */}
        <div className="absolute -left-16 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-blue-500/5 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-8">
          {/* LEFT CONTENT */}
          <div className="flex-1 min-w-0">
            {/* META */}
            <div className="mb-3 sm:mb-5 flex flex-wrap items-center gap-2 sm:gap-4">
              <span
                style={{ fontFamily: "Manrope, sans-serif" }}
                className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#C7C4D7]"
              >
                {item.date}
              </span>

              <div className="h-2.5 w-px bg-white/10" />

              <span
                style={{ fontFamily: "Manrope, sans-serif" }}
                className="text-[12px] font-extralight tracking-[0.16em] text-[#C7C4D7]"
              >
                {item.genre}
              </span>
            </div>

            {/* TITLE */}
            <h2
              style={{ fontFamily: '"Noto Serif", serif' }}
              className="text-2xl sm:text-3xl lg:text-[44px] font-semibold leading-tight lg:leading-none tracking-[-0.03em] text-[#f3f4f6]"
            >
              {item.title}
            </h2>

            {/* AUTHOR */}
            <p
              style={{ fontFamily: "Manrope, sans-serif" }}
              className="mt-2 sm:mt-3 text-base sm:text-lg lg:text-[21px] text-[#9ea6b5]"
            >
              {item.author}
              <span className="mx-2 text-[#596273]">•</span>
              <span>{item.genre}</span>
            </p>

            {/* STATS */}
            <div className="mt-6 sm:mt-10 flex flex-wrap items-center gap-6 sm:gap-14">
              <div>
                <p
                  style={{ fontFamily: "Manrope, sans-serif" }}
                  className="text-[9px] uppercase tracking-[0.18em] text-[#5d6779]"
                >
                  Progress
                </p>

                <p
                  style={{ fontFamily: "Manrope, sans-serif" }}
                  className="mt-2 text-base sm:text-[18px] font-medium text-[#C1C1FF]"
                >
                  Read {item.pages} {item.pages === 1 ? "page" : "pages"}
                </p>
              </div>

              <div>
                <p
                  style={{ fontFamily: "Manrope, sans-serif" }}
                  className="text-[9px] uppercase tracking-[0.18em] text-[#5d6779]"
                >
                  Checkpoint
                </p>

                <p
                  style={{ fontFamily: "Manrope, sans-serif" }}
                  className="mt-2 text-base sm:text-[18px] font-medium text-[#C1C1FF]"
                >
                  {item.isCompleted ? "Completed Story" : `${item.progress}% Completed`}
                </p>
              </div>

              <div>
                <p
                  style={{ fontFamily: "Manrope, sans-serif" }}
                  className="text-[9px] uppercase tracking-[0.18em] text-[#5d6779]"
                >
                  Time Spent
                </p>

                <p
                  style={{ fontFamily: "Manrope, sans-serif" }}
                  className="mt-2 text-[18px] font-medium text-[#C1C1FF]"
                >
                  {item.duration}
                </p>
              </div>
            </div>

            {/* PROGRESS */}
            <div className="mt-10 h-[2px] w-full overflow-hidden rounded-full bg-white/5">
              <div
                style={{ width: `${item.progress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#d8deff] via-[#9bb1ff] to-[#6680ff]"
              />
            </div>
          </div>

          {/* RIGHT BOOK */}
          <div className="relative shrink-0">
            <div className="relative overflow-hidden rounded-md bg-black">
              <Image
                src={item.cover || FALLBACK_COVER}
                alt={item.title}
                width={170}
                height={230}
                unoptimized
                className="rounded-md h-[180px] w-[120px] object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
function VelocityCard({
  velocity,
}: {
  velocity: HistoryResponse["velocity"];
}) {
  return (
    <div className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl flex flex-col justify-between">
      <p 
      style={{ fontFamily: "Manrope, sans-serif" }}
      className="text-[12px] font-thin tracking-[2px] text-[#C7C4D7]/60">
        Reading Velocity
      </p>

      <div className="mt-5 flex items-end gap-2">
        <span 
        style={{ fontFamily: "Manrope, sans-serif" }}
        className="text-5xl font-bold text-white">
          {velocity.pagesThisWeek}
        </span>
        <span 
        style={{ fontFamily: "Manrope, sans-serif" }}
        className="mb-1 text-sm font-light text-[#C7C4D7]">Pages this week</span>
      </div>

      <div className="flex scale-y-[-1] items-end gap-2 mt-8 h-24">
        {velocity.bars.map((bar, index) => (
          <div
            key={bar.day || index}
            title={`${bar.day}: ${bar.pages} pages`}
            style={{ height: `${Math.round(bar.ratio * 88)}px` }}
            className={`
        relative w-[12px] overflow-hidden rounded-full
        ${
          bar.active
            ? "bg-[#C7C4D7] shadow-[0_0_18px_rgba(193,193,255,0.45)]"
            : "bg-[#323539]"
        }
      `}
          >
            {/* shine */}
            {!bar.active && (
              <div className="absolute inset-x-0 top-0 h-[35%] rounded-full bg-[#C7C4D7]/40" />
            )}
          </div>
        ))}
      </div>

    <div className="flex w-full">
      <p 
      style={{ fontFamily: "Manrope, sans-serif" }}
      className="mt-6 text-[12px] font-thin text-[#C7C4D7]/40 ml-auto">
        {velocity.pagesThisWeek > 0
          ? `Activity Peaked on ${velocity.peakDay}`
          : "Start reading to track your weekly velocity"}
      </p>
      </div>
    </div>
  );
}

function AchievementCard({
  achievement,
}: {
  achievement: HistoryResponse["achievement"];
}) {
  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 to-purple-500/10 p-6 flex flex-col justify-center">
      <div className="absolute -right-7.5 -top-7.5 h-28 w-28 rounded-full bg-indigo-500/20 blur-3xl" />

      <div className="relative flex flex-col justify-center items-center">
        <div className="flex h-14 w-14 items-center justify-center text-center">
          <BookOpen className="size-6 text-indigo-200" />
        </div>

        <div>
        <h3 className="mt-6 text-xl font-semibold text-white text-center">
          Scholar Milestone
        </h3>
        </div>

        <div>
        <p className="mt-3 text-sm leading-7 text-slate-300 text-center">
          You’ve completed {achievement.completedStories}{" "}
          {achievement.completedStories === 1 ? "volume" : "volumes"} across{" "}
          {achievement.totalStoriesRead}{" "}
          {achievement.totalStoriesRead === 1 ? "story" : "stories"} read.
        </p>
        </div>

        <Link
          href="/discover"
          className="mt-8 flex items-center gap-2 text-sm text-indigo-200 transition hover:text-white"
        >
          EXPLORE MORE
          <ChevronRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}

const DEFAULT_VELOCITY: HistoryResponse["velocity"] = {
  pagesThisWeek: 0,
  peakDay: "No activity yet",
  bars: [
    { day: "Monday", pages: 0, active: false, ratio: 0.25 },
    { day: "Tuesday", pages: 0, active: false, ratio: 0.25 },
    { day: "Wednesday", pages: 0, active: false, ratio: 0.25 },
    { day: "Thursday", pages: 0, active: false, ratio: 0.25 },
    { day: "Friday", pages: 0, active: false, ratio: 0.25 },
    { day: "Saturday", pages: 0, active: false, ratio: 0.25 },
    { day: "Sunday", pages: 0, active: false, ratio: 0.25 },
  ],
};

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryTimelineItem[]>([]);
  const [velocity, setVelocity] = useState<HistoryResponse["velocity"]>(DEFAULT_VELOCITY);
  const [achievement, setAchievement] = useState<HistoryResponse["achievement"]>({
    completedStories: 0,
    totalStoriesRead: 0,
    totalPagesRead: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    if (!getAuthToken()) {
      setIsLoading(false);
      return;
    }

    getReadingHistory()
      .then((data) => {
        if (!isMounted) return;
        setHistory(data.history || []);
        setVelocity(data.velocity || DEFAULT_VELOCITY);
        setAchievement(
          data.achievement || {
            completedStories: 0,
            totalStoriesRead: 0,
            totalPagesRead: 0,
          }
        );
      })
      .catch(() => {
        // Keep empty state on error
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const renderTimeline = () => {
    if (isLoading) {
      return (
        <div className="rounded-xl border border-white/10 bg-[#0b1019] p-8 text-center text-sm text-slate-400">
          Loading your reading journey...
        </div>
      );
    }

    if (history.length === 0) {
      return (
        <div className="rounded-xl border border-white/10 bg-[#0b1019] p-8 text-center">
          <p className="text-base font-medium text-white">No reading history yet</p>
          <p className="mt-2 text-sm text-slate-400">
            Stories you open and read will appear here automatically.
          </p>
          <Link
            href="/discover"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-300 hover:text-indigo-200"
          >
            Discover stories <ChevronRight className="size-4" />
          </Link>
        </div>
      );
    }

    return history.map((item) => <HistoryCard key={item.id} item={item} />);
  };

  return (
    <main className="min-h-screen bg-[#070B14] text-white">
      {/* background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[10%] top-[15%] h-[320px] w-[320px] rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="absolute bottom-[10%] right-[15%] h-[280px] w-[280px] rounded-full bg-purple-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-16">
        <SectionHeading />

        {/* timeline */}
        <div className="relative ml-2 sm:ml-5 border-l border-white/10 pl-4 sm:pl-8">
          <div className="space-y-8 sm:space-y-14">{renderTimeline()}</div>
        </div>

        {/* bottom cards */}
        <div className="mt-12 sm:mt-20 sm:ml-4 grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6">
          <VelocityCard velocity={velocity} />
          <AchievementCard achievement={achievement} />
        </div>
      </div>
    </main>
  );
}
