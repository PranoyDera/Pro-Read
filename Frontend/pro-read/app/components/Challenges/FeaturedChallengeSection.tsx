"use client";

import React from "react";
import { Users, Sparkles, PenLine, BookOpen, Check } from "lucide-react";

export type FeaturedChallengeData = {
  id: number;
  title: string;
  description: string | null;
  category: string;
  joined_count: number;
  reward_badge: string | null;
  progress_unit: string | null;
};

type FeaturedChallengeSectionProps = {
  challenge?: FeaturedChallengeData | null;
  submittedToday: boolean;
  onSubmitEntry: () => void;
  activeDaysCompleted: number;
  activeDaysTotal: number;
  activeProgressPct: number;
};

export default function FeaturedChallengeSection({
  challenge,
  submittedToday,
  onSubmitEntry,
  activeDaysCompleted,
  activeDaysTotal,
  activeProgressPct,
}: FeaturedChallengeSectionProps) {
  const title =
    challenge?.title || "The Autumnal Anthology: 30-Day Flash Fiction";
  const description =
    challenge?.description ||
    "Craft a complete 300-word micro-story each evening inspired by nocturnal motifs, fading seasons, and quiet turning points.";
  const category = challenge?.category || "Active Challenge";
  const participantsLabel = challenge
    ? `${challenge.joined_count.toLocaleString()} writers participating`
    : "2,418 writers participating";
  const rewardBadge = challenge?.reward_badge || "Autumnal Quill Badge";
  const progressUnit = challenge?.progress_unit || "Days";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121622] shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT CONTENT */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 relative z-10">
          <div className="space-y-4">
            {/* Badges Row */}
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center rounded-full bg-indigo-500/20 border border-indigo-400/25 px-3 py-1 font-semibold text-indigo-200">
                {category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <Users className="h-3.5 w-3.5" />
                {participantsLabel}
              </span>
            </div>

            {/* Title & Description */}
            <h2
              style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
              className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold leading-tight text-white"
            >
              {title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-xl">
              {description}
            </p>
          </div>

          {/* Progress */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-300 font-medium">Your Progress</span>
              <span className="text-indigo-200 font-semibold">
                {activeDaysCompleted} / {activeDaysTotal} {progressUnit}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-purple-300 transition-all duration-500"
                style={{ width: `${activeProgressPct}%` }}
              />
            </div>
          </div>

          {/* Reward & CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <p className="text-[11px] text-slate-400">Completion Reward</p>
                <p className="text-xs sm:text-sm font-semibold text-white">
                  {rewardBadge}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSubmitEntry}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition cursor-pointer shadow-lg ${
                submittedToday
                  ? "bg-emerald-500/20 border border-emerald-400/30 text-emerald-200"
                  : "bg-[#8d96ff] hover:bg-[#7b85f5] text-[#0c1020]"
              }`}
            >
              {submittedToday ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Entry Submitted</span>
                </>
              ) : (
                <>
                  <PenLine className="h-4 w-4" />
                  <span>Submit Today&apos;s Entry</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT ATMOSPHERIC VISUAL */}
        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full overflow-hidden bg-[#0c101b]">
          {/* Ambient gradients & glows */}
          <div className="absolute inset-0 bg-gradient-to-l from-indigo-950/60 via-[#0d1222]/80 to-[#121622]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="absolute top-1/3 right-1/4 h-40 w-40 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="absolute bottom-6 left-1/4 h-36 w-36 rounded-full bg-purple-500/20 blur-3xl" />

          {/* Decorative Book Emblem */}
          <div className="relative h-full w-full flex flex-col items-center justify-center p-8">
            <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-indigo-300/20 bg-gradient-to-br from-indigo-500/15 via-slate-900/60 to-amber-500/10 shadow-[0_0_60px_rgba(129,140,248,0.22)]">
              <div className="absolute -inset-3 rounded-full border border-dashed border-amber-200/15" />
              <div className="absolute -top-2 right-4 h-2 w-2 rounded-full bg-amber-200/80 shadow-[0_0_12px_rgba(253,230,138,0.9)]" />
              <div className="absolute bottom-3 left-2 h-1.5 w-1.5 rounded-full bg-indigo-300/80 shadow-[0_0_10px_rgba(165,180,252,0.9)]" />
              <div className="absolute top-6 -left-3 h-1 w-1 rounded-full bg-amber-100/70" />
              <BookOpen className="h-14 w-14 text-amber-100/85 drop-shadow-[0_0_18px_rgba(253,230,138,0.35)]" />
            </div>
            <p className="mt-5 text-[11px] uppercase tracking-[0.25em] text-indigo-200/60 font-medium">
              Autumn Term Edition
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
