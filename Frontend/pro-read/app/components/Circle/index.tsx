"use client";

import React, { useState } from "react";
import {
  PenSquare,
  Mic,
  Headphones,
  MessageSquare,
  Bookmark,
  BookOpen,
  Globe,
  Feather,
  Check,
} from "lucide-react";

type DiscussionTab =
  | "All Discussions"
  | "Book Clubs"
  | "Story Critiques"
  | "Craft & Theory";

type Discussion = {
  id: string;
  author: string;
  initials: string;
  avatarGradient: string;
  role: string;
  timeAgo: string;
  category: Exclude<DiscussionTab, "All Discussions">;
  title: string;
  excerpt: string;
  replies: number;
};

type ReadingCircle = {
  id: string;
  name: string;
  meta: string;
  description: string;
  icon: "book" | "globe" | "feather";
};

type Contributor = {
  rank: number;
  name: string;
  initials: string;
  avatarGradient: string;
  stat: string;
};

const TABS: DiscussionTab[] = [
  "All Discussions",
  "Book Clubs",
  "Story Critiques",
  "Craft & Theory",
];

const DISCUSSIONS: Discussion[] = [
  {
    id: "negative-space",
    author: "Julian Mercer",
    initials: "JM",
    avatarGradient: "from-amber-500 to-orange-700",
    role: "Essayist",
    timeAgo: "2h ago",
    category: "Craft & Theory",
    title: "On the Quiet Rhythm of Negative Space in Short Fiction",
    excerpt:
      "When we remove exposition, the reader's imagination rushes in to fill the silence. Looking at Chekhov's late stories and modern minimalist prose, how do you calibrate what remain...",
    replies: 38,
  },
  {
    id: "piranesi-club",
    author: "Clara Lindqvist",
    initials: "CL",
    avatarGradient: "from-cyan-500 to-blue-700",
    role: "Curator",
    timeAgo: "5h ago",
    category: "Book Clubs",
    title: "October Read: Piranesi — Chapters 1 to 4 Discussion Thread",
    excerpt:
      "The House is both sanctuary and labyrinth. Share your initial impressions of the narrator's journals, the tides, and the statues that populate the lower halls.",
    replies: 64,
  },
  {
    id: "glass-observatory",
    author: "Marcus Thorne",
    initials: "MT",
    avatarGradient: "from-slate-500 to-slate-700",
    role: "Novelist",
    timeAgo: "9h ago",
    category: "Story Critiques",
    title: 'Seeking Feedback: Opening 1,200 Words of "The Glass Observatory"',
    excerpt:
      "I'm experimenting with a slower, atmospheric opening set in an abandoned coastal observatory. Does the pacing hold your attention through the third page?",
    replies: 21,
  },
  {
    id: "translating-cadence",
    author: "Sora Takahashi",
    initials: "ST",
    avatarGradient: "from-purple-500 to-indigo-700",
    role: "Poet",
    timeAgo: "1d ago",
    category: "Craft & Theory",
    title: "Translating Cadence: Preserving Musicality Across Languages",
    excerpt:
      "A look at how translators navigate the tension between literal accuracy and the emotional pulse of a sentence.",
    replies: 47,
  },
];

const READING_CIRCLES: ReadingCircle[] = [
  {
    id: "dark-academia",
    name: "The Dark Academia Society",
    meta: "1,420 members • Weekly Salons",
    description:
      "Gothic classics, campus mysteries, and essays on scholarship and obsession.",
    icon: "book",
  },
  {
    id: "speculative-guild",
    name: "Speculative Fiction Guild",
    meta: "985 members • Critique Exchange",
    description:
      "Worldbuilding, literary sci-fi, and strange tales from emerging voices.",
    icon: "globe",
  },
  {
    id: "poetics-prose",
    name: "Poetics & Prose",
    meta: "760 members • Monthly Anthology",
    description:
      "Close readings of contemporary poetry, lyric essays, and micro-fiction.",
    icon: "feather",
  },
];

const TOP_CONTRIBUTORS: Contributor[] = [
  {
    rank: 1,
    name: "Dr. Elena Vance",
    initials: "EV",
    avatarGradient: "from-indigo-500 to-purple-700",
    stat: "42 essays & salons",
  },
  {
    rank: 2,
    name: "Julian Mercer",
    initials: "JM",
    avatarGradient: "from-amber-500 to-orange-700",
    stat: "35 critiques",
  },
  {
    rank: 3,
    name: "Clara Lindqvist",
    initials: "CL",
    avatarGradient: "from-cyan-500 to-blue-700",
    stat: "29 club threads",
  },
];

function CircleIcon({ type }: { type: ReadingCircle["icon"] }) {
  switch (type) {
    case "book":
      return <BookOpen className="h-4 w-4 text-indigo-300 shrink-0" />;
    case "globe":
      return <Globe className="h-4 w-4 text-indigo-300 shrink-0" />;
    default:
      return <Feather className="h-4 w-4 text-indigo-300 shrink-0" />;
  }
}

export default function CircleComponent() {
  const [activeTab, setActiveTab] = useState<DiscussionTab>("All Discussions");
  const [joinedSalon, setJoinedSalon] = useState(false);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});
  const [joinedCircles, setJoinedCircles] = useState<Record<string, boolean>>(
    {}
  );

  const filteredDiscussions =
    activeTab === "All Discussions"
      ? DISCUSSIONS
      : DISCUSSIONS.filter((d) => d.category === activeTab);

  const toggleBookmark = (id: string) => {
    setBookmarked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCircle = (id: string) => {
    setJoinedCircles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#070c18] text-white px-4 py-8 sm:px-6 md:px-10 max-w-7xl mx-auto space-y-8">
      {/* HEADER */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <h1
            style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            The Circle
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Where readers and writers gather for thoughtful discourse, live
            salons, and curated book clubs.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-lg bg-[#8d96ff] hover:bg-[#7b85f5] px-4 py-2.5 text-sm font-semibold text-[#0c1020] transition cursor-pointer shadow-lg shrink-0"
        >
          <PenSquare className="h-4 w-4" />
          <span>Start a Discussion</span>
        </button>
      </header>

      {/* FEATURED LIVE LITERARY SALON */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121622] p-6 sm:p-8 lg:p-10 shadow-2xl">
        {/* Ambient background glows */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#121622] via-indigo-950/30 to-purple-950/30" />
        <div className="pointer-events-none absolute -top-24 right-10 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-purple-600/15 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-300 animate-pulse" />
              Live Literary Salon
            </span>

            <h2
              style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
              className="text-2xl sm:text-3xl font-bold leading-tight text-white"
            >
              The Architecture of Memory in Contemporary Speculative Fiction
            </h2>

            <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">
              An intimate evening exploring how unreliable narrators, fragmented
              timelines, and architectural spaces shape modern speculative
              prose.
            </p>

            {/* Host & Listeners */}
            <div className="flex flex-wrap items-center gap-5 pt-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-700 text-xs font-bold text-white ring-2 ring-white/10">
                  EV
                </div>
                <div className="leading-tight">
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    Dr. Elena Vance
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Salon Host &amp; Essayist
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-300">
                <Headphones className="h-4 w-4 text-indigo-300" />
                <span className="font-semibold text-white">
                  {joinedSalon ? 143 : 142}
                </span>
                <span className="text-slate-400">listening live</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setJoinedSalon((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 self-start lg:self-center rounded-lg px-5 py-2.5 text-sm font-semibold transition cursor-pointer shadow-lg shrink-0 ${
              joinedSalon
                ? "bg-emerald-500/20 border border-emerald-400/30 text-emerald-200"
                : "bg-[#8d96ff] hover:bg-[#7b85f5] text-[#0c1020]"
            }`}
          >
            {joinedSalon ? (
              <>
                <Check className="h-4 w-4" />
                <span>Joined Salon</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                <span>Join Salon</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* MAIN TWO-COLUMN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8">
        {/* LEFT COLUMN: TABS & DISCUSSIONS */}
        <div className="lg:col-span-8 space-y-5">
          {/* FILTER TABS */}
          <div className="flex flex-wrap items-center gap-2">
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition cursor-pointer border ${
                    isActive
                      ? "bg-indigo-500/20 border-indigo-400/30 text-indigo-200"
                      : "bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* DISCUSSION LIST */}
          <div className="space-y-4">
            {filteredDiscussions.map((item) => {
              const isSaved = Boolean(bookmarked[item.id]);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#121622] p-5 sm:p-6 transition hover:border-white/20 space-y-4"
                >
                  {/* Author Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.avatarGradient} text-[11px] font-bold text-white ring-1 ring-white/10`}
                      >
                        {item.initials}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-white">
                          {item.author}
                        </span>
                        <span className="rounded bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-slate-300">
                          {item.role}
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400">{item.timeAgo}</span>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] text-slate-300">
                      {item.category}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="space-y-1.5">
                    <h3
                      style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
                      className="text-lg sm:text-xl font-bold text-white leading-snug"
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      {item.excerpt}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {item.replies} replies
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.id)}
                      aria-label={
                        isSaved ? "Remove bookmark" : "Bookmark discussion"
                      }
                      className={`rounded-md p-1.5 transition cursor-pointer ${
                        isSaved
                          ? "text-indigo-300 bg-indigo-500/15"
                          : "text-slate-400 hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: CIRCLES & TOP CONTRIBUTORS */}
        <aside className="lg:col-span-4 space-y-6">
          {/* CURATED READING CIRCLES */}
          <div className="space-y-4">
            <h2
              style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
              className="text-xl font-bold text-white"
            >
              Curated Reading Circles
            </h2>

            <div className="space-y-4">
              {READING_CIRCLES.map((circle) => {
                const isJoined = Boolean(joinedCircles[circle.id]);
                return (
                  <div
                    key={circle.id}
                    className="rounded-2xl border border-white/10 bg-[#121622] p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-white">
                          {circle.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {circle.meta}
                        </p>
                      </div>
                      <CircleIcon type={circle.icon} />
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      {circle.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => toggleCircle(circle.id)}
                      className={`w-full rounded-lg py-2 text-xs font-semibold transition cursor-pointer border ${
                        isJoined
                          ? "border-indigo-400/30 bg-indigo-500/20 text-indigo-200"
                          : "border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-slate-100"
                      }`}
                    >
                      {isJoined ? "Joined Circle" : "Join Circle"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TOP CONTRIBUTORS */}
          <div className="rounded-2xl border border-white/10 bg-[#121622] p-5 space-y-4">
            <h2
              style={{ fontFamily: '"Noto Serif", Georgia, serif' }}
              className="text-lg font-bold text-white"
            >
              Top Contributors
            </h2>

            <div className="space-y-3">
              {TOP_CONTRIBUTORS.map((person) => (
                <div
                  key={person.rank}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${person.avatarGradient} text-xs font-bold text-white ring-1 ring-white/10`}
                    >
                      {person.initials}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="truncate text-sm font-semibold text-white">
                        {person.name}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {person.stat}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-400 shrink-0">
                    #{person.rank}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
