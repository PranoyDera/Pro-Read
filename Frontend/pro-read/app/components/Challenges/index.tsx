"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Flame, Loader2 } from "lucide-react";

import {
  challengesService,
  type ApiChallenge,
} from "@/app/Service/ChallengesService";
import FeaturedChallengeSection from "./FeaturedChallengeSection";
import CurrentQuestsSection, { type Quest } from "./CurrentQuestsSection";
import MilestonesLeaderboardSection, {
  type MilestoneBadge,
  type LeaderboardEntry,
} from "./MilestonesLeaderboardSection";

const MILESTONES: MilestoneBadge[] = [
  {
    id: "first-folio",
    title: "First Folio",
    subtitle: "10,000 words",
    unlocked: true,
    icon: "feather",
  },
  {
    id: "night-owl",
    title: "Night Owl",
    subtitle: "7 midnight entries",
    unlocked: true,
    icon: "moon",
  },
  {
    id: "archivist",
    title: "Archivist",
    subtitle: "25 essays read",
    unlocked: true,
    icon: "book",
  },
  {
    id: "salon-critic",
    title: "Salon Critic",
    subtitle: "15 peer reviews",
    unlocked: true,
    icon: "critic",
  },
  {
    id: "autumnal-quill",
    title: "Autumnal Quill",
    subtitle: "18 / 30 days",
    unlocked: false,
    icon: "lock",
  },
  {
    id: "laureate",
    title: "Laureate",
    subtitle: "Top 10 Season",
    unlocked: false,
    icon: "lock",
  },
];

const LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    name: "Elena Vance",
    initials: "EV",
    avatarGradient: "from-indigo-500 to-purple-700",
    streak: "30-Day Streak",
    points: "2,840 pts",
  },
  {
    rank: 2,
    name: "Julian Mercer",
    initials: "JM",
    avatarGradient: "from-amber-500 to-orange-700",
    streak: "27-Day Streak",
    points: "2,615 pts",
  },
  {
    rank: 3,
    name: "Clara Lin",
    initials: "CL",
    avatarGradient: "from-cyan-500 to-blue-700",
    streak: "24-Day Streak",
    points: "2,390 pts",
  },
  {
    rank: 4,
    name: "Arthur Pendelton",
    initials: "AP",
    avatarGradient: "from-emerald-500 to-teal-700",
    streak: "21-Day Streak",
    points: "2,110 pts",
  },
];

function formatEndsIn(endsAt: string | null): string | undefined {
  if (!endsAt) return undefined;
  const diffMs = new Date(endsAt).getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Ends today";
  if (days === 1) return "Ends in 1 day";
  return `Ends in ${days} days`;
}

function mapApiChallengeToQuest(item: ApiChallenge): Quest {
  return {
    id: String(item.id),
    category: item.category,
    joinedCount: `${item.joined_count.toLocaleString()} joined`,
    title: item.title,
    description: item.description || "",
    progressCurrent:
      item.progress_total !== null ? item.progress_current ?? 0 : undefined,
    progressTotal: item.progress_total ?? undefined,
    progressUnit: item.progress_unit ?? undefined,
    endsIn: formatEndsIn(item.ends_at),
    rewardPoints:
      item.reward_points > 0 ? `+${item.reward_points} pts` : undefined,
  };
}

export default function ChallengesComponent() {
  const [featuredChallenge, setFeaturedChallenge] =
    useState<ApiChallenge | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [joinedQuests, setJoinedQuests] = useState<Record<string, boolean>>({});
  const [submittedToday, setSubmittedToday] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChallenges = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await challengesService.getChallenges();

      setFeaturedChallenge(data.featuredChallenge || null);

      const questList = data.quests || [];
      setQuests(questList.map(mapApiChallengeToQuest));

      const joinedMap: Record<string, boolean> = {};
      questList.forEach((q) => {
        if (q.is_joined) {
          joinedMap[String(q.id)] = true;
        }
      });
      setJoinedQuests(joinedMap);
    } catch (err: unknown) {
      console.error("Failed to fetch challenges:", err);
      setError("Failed to load challenges. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchChallenges();
  }, [fetchChallenges]);

  const activeDaysTotal = featuredChallenge?.progress_total || 30;
  const activeDaysCompleted = featuredChallenge
    ? Math.min(
        activeDaysTotal,
        (featuredChallenge.progress_current ?? 0) + (submittedToday ? 1 : 0)
      )
    : submittedToday
      ? 19
      : 18;
  const activeProgressPct = Math.round(
    (activeDaysCompleted / activeDaysTotal) * 100
  );

  const handleSubmitEntry = async () => {
    if (!featuredChallenge) {
      setSubmittedToday(true);
      return;
    }

    try {
      if (!featuredChallenge.is_joined) {
        await challengesService.joinChallenge(featuredChallenge.id);
      }
      await challengesService.updateChallengeProgress(featuredChallenge.id, 1);
      setSubmittedToday(true);
      await fetchChallenges();
    } catch (err) {
      console.error("Failed to submit challenge entry:", err);
    }
  };

  const toggleJoin = async (questId: string) => {
    const isCurrentlyJoined = Boolean(joinedQuests[questId]);

    setJoinedQuests((prev) => ({
      ...prev,
      [questId]: !isCurrentlyJoined,
    }));

    try {
      if (isCurrentlyJoined) {
        await challengesService.leaveChallenge(questId);
      } else {
        await challengesService.joinChallenge(questId);
      }
      await fetchChallenges();
    } catch (err) {
      console.error("Failed to toggle challenge membership:", err);
      setJoinedQuests((prev) => ({
        ...prev,
        [questId]: isCurrentlyJoined,
      }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070c18] text-white flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070c18] text-white px-4 py-8 sm:px-6 md:px-10 max-w-7xl mx-auto space-y-10">
      {/* HEADER */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2 max-w-xl">
          <h1
            style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Challenges
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Seasonal writing prompts, reading marathons, and scholarly
            milestones to sharpen your craft.
          </p>
        </div>

        {/* STATS PILL */}
        <div className="inline-flex items-center gap-3 self-start md:self-auto rounded-full border border-white/10 bg-[#121622] px-4 py-2.5 text-xs sm:text-sm font-medium shadow-lg">
          <span className="inline-flex items-center gap-1.5 text-slate-100">
            <Flame className="h-4 w-4 text-indigo-300" />
            <span>{submittedToday ? "19" : "18"} Day Streak</span>
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-slate-300">1,420 pts</span>
          <span className="h-1 w-1 rounded-full bg-slate-600" />
          <span className="text-indigo-300">4 Badges</span>
        </div>
      </header>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <FeaturedChallengeSection
        challenge={featuredChallenge}
        submittedToday={submittedToday}
        onSubmitEntry={handleSubmitEntry}
        activeDaysCompleted={activeDaysCompleted}
        activeDaysTotal={activeDaysTotal}
        activeProgressPct={activeProgressPct}
      />

      <CurrentQuestsSection
        quests={quests}
        joinedQuests={joinedQuests}
        onToggleJoin={toggleJoin}
      />

      <MilestonesLeaderboardSection
        milestones={MILESTONES}
        leaderboard={LEADERBOARD}
      />
    </div>
  );
}
