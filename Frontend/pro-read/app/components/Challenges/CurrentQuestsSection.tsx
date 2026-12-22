"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

export type Quest = {
  id: string;
  category: string;
  joinedCount: string;
  title: string;
  description: string;
  progressCurrent?: number;
  progressTotal?: number;
  progressUnit?: string;
  endsIn?: string;
  rewardPoints?: string;
};

type CurrentQuestsSectionProps = {
  quests: Quest[];
  joinedQuests: Record<string, boolean>;
  onToggleJoin: (questId: string) => void;
};

export default function CurrentQuestsSection({
  quests,
  joinedQuests,
  onToggleJoin,
}: CurrentQuestsSectionProps) {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2
          style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
          className="text-2xl font-bold text-white"
        >
          Current Quests &amp; Prompts
        </h2>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-indigo-300 hover:text-indigo-200 transition cursor-pointer"
        >
          <span>View all quests</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {quests.map((quest) => {
          const isJoined = Boolean(joinedQuests[quest.id]);
          const hasProgress =
            typeof quest.progressCurrent === "number" &&
            typeof quest.progressTotal === "number";
          const pct = hasProgress
            ? Math.round((quest.progressCurrent! / quest.progressTotal!) * 100)
            : 0;

          return (
            <div
              key={quest.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#121622] p-6 transition hover:border-white/20"
            >
              <div className="space-y-4">
                {/* Top Row */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-1 text-slate-300 font-medium">
                    {quest.category}
                  </span>
                  <span className="text-slate-400">{quest.joinedCount}</span>
                </div>

                {/* Title & Desc */}
                <div className="space-y-2">
                  <h3
                    style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
                    className="text-lg font-bold text-white leading-snug"
                  >
                    {quest.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {quest.description}
                  </p>
                </div>
              </div>

              {/* Bottom Progress / Meta + Action */}
              <div className="mt-6 space-y-4">
                {hasProgress ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Progress</span>
                      <span className="text-indigo-200 font-medium">
                        {quest.progressCurrent} / {quest.progressTotal}{" "}
                        {quest.progressUnit}
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">{quest.endsIn}</span>
                    <span className="text-indigo-300 font-semibold">
                      {quest.rewardPoints}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onToggleJoin(quest.id)}
                  className={`w-full rounded-lg py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                    isJoined
                      ? "border-indigo-400/30 bg-indigo-500/20 text-indigo-200"
                      : "border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-slate-100"
                  }`}
                >
                  {isJoined ? "Joined" : "Join Challenge"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
