"use client";

import React from "react";
import {
  BookOpen,
  Moon,
  MessageSquare,
  Lock,
  Feather,
  Award,
} from "lucide-react";

export type MilestoneBadge = {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  icon: "feather" | "moon" | "book" | "critic" | "lock";
};

export type LeaderboardEntry = {
  rank: number;
  name: string;
  initials: string;
  avatarGradient: string;
  streak: string;
  points: string;
};

type MilestonesLeaderboardSectionProps = {
  milestones: MilestoneBadge[];
  leaderboard: LeaderboardEntry[];
};

function MilestoneIcon({ type }: { type: MilestoneBadge["icon"] }) {
  switch (type) {
    case "feather":
      return <Feather className="h-5 w-5" />;
    case "moon":
      return <Moon className="h-5 w-5" />;
    case "book":
      return <BookOpen className="h-5 w-5" />;
    case "critic":
      return <MessageSquare className="h-5 w-5" />;
    default:
      return <Lock className="h-5 w-5" />;
  }
}

export default function MilestonesLeaderboardSection({
  milestones,
  leaderboard,
}: MilestonesLeaderboardSectionProps) {
  const unlockedCount = milestones.filter((badge) => badge.unlocked).length;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-6">
      {/* SCHOLARLY MILESTONES & BADGES */}
      <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#121622] p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2
            style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
            className="text-xl sm:text-2xl font-bold text-white"
          >
            Scholarly Milestones &amp; Badges
          </h2>
          <span className="text-xs text-slate-400 font-medium">
            {unlockedCount} of {milestones.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {milestones.map((badge) => (
            <div
              key={badge.id}
              className={`flex flex-col items-center justify-center text-center rounded-xl border p-5 transition ${
                badge.unlocked
                  ? "border-indigo-400/20 bg-gradient-to-b from-indigo-500/[0.08] to-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                  : "border-white/5 bg-white/[0.02] opacity-60"
              }`}
            >
              <div
                className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full border ${
                  badge.unlocked
                    ? "border-indigo-400/35 bg-indigo-500/20 text-indigo-200 shadow-[0_0_24px_rgba(99,102,241,0.22)]"
                    : "border-white/10 bg-white/[0.04] text-slate-500"
                }`}
              >
                <MilestoneIcon type={badge.icon} />
              </div>
              <p
                className={`text-sm font-semibold ${
                  badge.unlocked ? "text-white" : "text-slate-400"
                }`}
              >
                {badge.title}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {badge.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* SEASON LEADERBOARD */}
      <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#121622] p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2
            style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
            className="text-xl sm:text-2xl font-bold text-white"
          >
            Season Leaderboard
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300">
            <Award className="h-3.5 w-3.5" />
            Autumn Term
          </span>
        </div>

        <div className="space-y-3">
          {leaderboard.map((entry) => (
            <div
              key={entry.rank}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-white/[0.03] px-4 py-3 hover:bg-white/[0.05] transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-5 text-center text-sm font-bold shrink-0 ${
                    entry.rank === 1 ? "text-indigo-300" : "text-slate-400"
                  }`}
                >
                  {entry.rank}
                </span>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${entry.avatarGradient} text-xs font-bold text-white ring-2 ring-white/10`}
                >
                  {entry.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {entry.name}
                  </p>
                  <p className="text-[11px] text-slate-400">{entry.streak}</p>
                </div>
              </div>

              <span className="text-xs sm:text-sm font-semibold text-slate-200 shrink-0">
                {entry.points}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
