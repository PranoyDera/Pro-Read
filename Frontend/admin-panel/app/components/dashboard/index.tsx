"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Users,
  Eye,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  Clock,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/app/components/ui/card";

export default function DashboardComponent() {
  const stats = [
    {
      title: "Total Stories",
      value: "1,248",
      change: "+12.5%",
      isPositive: true,
      icon: BookOpen,
      desc: "vs last month",
      accent: "from-blue-600 to-indigo-700",
      iconBg: "bg-blue-50 text-blue-700 border-blue-200",
      changeColor: "text-blue-700",
    },
    {
      title: "Active Readers",
      value: "42.8k",
      change: "+18.2%",
      isPositive: true,
      icon: Users,
      desc: "monthly active",
      accent: "from-emerald-600 to-teal-700",
      iconBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      changeColor: "text-emerald-700",
    },
    {
      title: "Total Reads",
      value: "389.2k",
      change: "+24.0%",
      isPositive: true,
      icon: Eye,
      desc: "across all genres",
      accent: "from-amber-600 to-orange-700",
      iconBg: "bg-amber-50 text-amber-700 border-amber-200",
      changeColor: "text-amber-700",
    },
    {
      title: "Pending Reports",
      value: "7",
      change: "-3 resolved",
      isPositive: true,
      icon: AlertCircle,
      desc: "requires review",
      accent: "from-rose-600 to-red-700",
      iconBg: "bg-rose-50 text-rose-700 border-rose-200",
      changeColor: "text-rose-700",
    },
  ];

  const recentStories = [
    {
      id: 101,
      title: "The Whispering Shadows of Elysium",
      author: "Aria Sterling",
      genre: "High Fantasy",
      reads: "1,890",
      status: "Published",
      date: "Just now",
    },
    {
      id: 102,
      title: "Neon Horizon: Syndicate Protocols",
      author: "Marcus Vance",
      genre: "Cyberpunk",
      reads: "1,240",
      status: "Published",
      date: "2 hours ago",
    },
    {
      id: 103,
      title: "Echoes of the Ancient Library",
      author: "Julian Barnes",
      genre: "Dark Academia",
      reads: "3,410",
      status: "Published",
      date: "5 hours ago",
    },
    {
      id: 104,
      title: "Quantum Drift: Beyond the Event Horizon",
      author: "Elena Rostova",
      genre: "Sci-Fi",
      reads: "0",
      status: "Draft",
      date: "Yesterday",
    },
  ];

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-neutral-100/70 p-6 md:p-10 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-8 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              Dashboard Overview
            </h1>
            <span className="flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full border border-neutral-300 bg-white text-neutral-800 font-mono shadow-2xs">
              <Sparkles className="w-3 h-3 text-neutral-900" /> Pro-Read Admin
            </span>
          </div>
          <p className="text-sm text-neutral-600 mt-1">
            Real-time platform insights, reading performance, and quick moderation actions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/story-management">
            <Button
              variant="default"
              size="sm"
              className="gap-2 bg-neutral-950 text-white hover:bg-neutral-800 shadow-sm cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Manage Stories
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid: Sleek, Compact & Beautiful Light KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6">
        {stats.map((stat, idx) => {
          const IconComponent = stat.icon;
          return (
            <Card
              key={idx}
              className="relative overflow-hidden py-0 gap-0 rounded-[5px] bg-white/95 border border-neutral-200/90 shadow-2xs hover:shadow-md hover:border-neutral-300/90 hover:-translate-y-0.5 transition-all duration-200 flex flex-row"
            >
              {/* Left Accent Gradient Bar */}
              <div className={`w-1 shrink-0 bg-gradient-to-b ${stat.accent}`} />

              <div className="p-4 flex-1 flex flex-col justify-between">
                {/* Header line: Title & Icon badge */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
                    {stat.title}
                  </span>
                  <div className={`p-1.5 rounded-md border shrink-0 ${stat.iconBg}`}>
                    <IconComponent className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Metric value and trend pill */}
                <div className="flex items-baseline justify-between gap-2 mt-2">
                  <span className="text-2xl font-bold tracking-tight text-neutral-900 font-mono">
                    {stat.value}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-neutral-100/90 border border-neutral-200/60 ${stat.changeColor}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>

                {/* Subtitle / Context label */}
                <p className="text-[11px] text-neutral-500 mt-1 truncate">
                  {stat.desc}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Secondary section: Recent Stories & Quick Access Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Recent Platform Stories Card */}
        <div className="lg:col-span-2 rounded-[5px] border border-neutral-200/80 bg-white/80 backdrop-blur-xl transition-colors duration-200 flex flex-col justify-between overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-neutral-100 bg-neutral-50/50">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-[6px] bg-neutral-900 text-white">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-neutral-900 tracking-tight">Recent Stories</h2>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-[4px] bg-neutral-200/70 text-neutral-700">
                    Live Feed
                  </span>
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Latest publications and submissions across the platform
                </p>
              </div>
            </div>
            <Link
              href="/story-management"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-950 px-3 py-1.5 rounded-[6px] hover:bg-neutral-100 transition-colors group"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Stories List */}
          <div className="divide-y divide-neutral-100/90 px-3 py-1">
            {recentStories.map((story) => {
              const isPublished = story.status === "Published";
              return (
                <div
                  key={story.id}
                  className="p-3.5 rounded-[6px] flex items-center justify-between gap-4 hover:bg-neutral-50/90 transition-all duration-150 group"
                >
                  <div className="min-w-0 flex-1 flex items-center gap-3.5">
                    {/* Story icon or avatar indicator */}
                    <div className="w-9 h-9 rounded-[6px] bg-neutral-100 border border-neutral-200/70 flex items-center justify-center text-neutral-600 shrink-0 group-hover:bg-neutral-900 group-hover:text-white transition-colors">
                      <BookOpen className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-neutral-900 group-hover:text-neutral-950 truncate">
                          {story.title}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-[4px] font-medium bg-neutral-100 text-neutral-600 border border-neutral-200/60 shrink-0">
                          {story.genre}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
                        <span className="font-medium text-neutral-600">by {story.author}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-neutral-400">
                          <Clock className="w-3 h-3" />
                          {story.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-semibold text-neutral-800 font-mono flex items-center justify-end gap-1">
                        <Eye className="w-3 h-3 text-neutral-400" />
                        {story.reads}
                      </div>
                      <div className="text-[10px] text-neutral-400">total reads</div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-[4px] border ${
                        isPublished
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                          : "bg-amber-50 text-amber-700 border-amber-200/80"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isPublished ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                      {story.status}
                    </span>

                    <Link
                      href="/story-management"
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-[4px] hover:bg-neutral-200/60 text-neutral-500 hover:text-neutral-900"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );  
            })}
          </div>

          {/* Footer stats glance */}
          <div className="px-6 py-3 bg-neutral-50/50 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
            <span>Showing recent submissions</span>
            <span className="font-medium text-neutral-700">Updated in real-time</span>
          </div>
        </div>

        {/* Platform Quick Links & Highlights */}
        <div className="flex flex-col gap-6">
          {/* Moderation / Action Card (White / Light Theme) */}
          <div className="relative overflow-hidden rounded-[5px] border border-neutral-200/80 bg-white/90 backdrop-blur-xl p-6 transition-colors duration-200 flex flex-col justify-between group">
            {/* Subtle light background accent glow */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/10 transition-all duration-500" />
            <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] bg-emerald-50 border border-emerald-200/70 text-[11px] uppercase tracking-wider text-emerald-700 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  Moderation Hub
                </div>
                <span className="text-[11px] font-mono font-medium text-neutral-400 bg-neutral-100/80 px-2 py-0.5 rounded-[4px] border border-neutral-200/60">
                  v2.4
                </span>
              </div>

              <h3 className="text-lg font-semibold text-neutral-900 mt-4 tracking-tight">
                Story Management
              </h3>
              <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                Filter content by genres, inspect community feedback, approve drafts, or flag inappropriate narratives.
              </p>

              <div className="grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-neutral-100">
                <div className="bg-neutral-50/90 rounded-[6px] p-3 border border-neutral-200/60">
                  <div className="text-[11px] font-medium text-neutral-500">Queue Review</div>
                  <div className="text-sm font-bold text-neutral-900 font-mono mt-0.5">7 Pending</div>
                </div>
                <div className="bg-neutral-50/90 rounded-[6px] p-3 border border-neutral-200/60">
                  <div className="text-[11px] font-medium text-neutral-500">Avg. Approval</div>
                  <div className="text-sm font-bold text-emerald-600 font-mono mt-0.5">18 mins</div>
                </div>
              </div>
            </div>

            <div className="mt-5 relative z-10">
              <Link href="/story-management" className="block">
                <Button
                  variant="default"
                  size="sm"
                  className="w-full justify-between bg-neutral-900 hover:bg-neutral-800 text-white transition-all cursor-pointer rounded-[6px] group/btn"
                >
                  <span className="font-medium text-xs">Open Story Management</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* System Status Card */}
          <div className="rounded-[5px] border border-neutral-200/80 bg-white/80 backdrop-blur-xl p-5 transition-colors duration-200">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-neutral-500 font-medium">
                <div className="p-1 rounded-[6px] bg-sky-50 border border-sky-200 text-sky-600">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                System Health
              </div>
              <span className="text-[11px] font-mono text-neutral-400">99.98% uptime</span>
            </div>

            <div className="flex items-center gap-2.5 mt-4 p-3 rounded-[6px] bg-neutral-50/80 border border-neutral-100">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-neutral-900">
                  All systems operational
                </div>
                <div className="text-[11px] text-neutral-500 truncate">
                  Next.js App & Database synced smoothly
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
