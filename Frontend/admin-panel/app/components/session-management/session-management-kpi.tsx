"use client";

import React from "react";
import { MonitorSmartphone, ShieldCheck, ShieldOff } from "lucide-react";
import { Card } from "@/app/components/ui/card";

interface SessionManagementKpiProps {
  totalSessions: number;
  activeSessions: number;
  loggedOutSessions: number;
}

export function SessionManagementKpi({
  totalSessions,
  activeSessions,
  loggedOutSessions,
}: SessionManagementKpiProps) {
  const kpis = [
    {
      title: "Total Sessions",
      value: totalSessions,
      desc: "All recorded device logins",
      icon: MonitorSmartphone,
      accent: "from-blue-600 to-indigo-700",
      iconBg: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Active Sessions",
      value: activeSessions,
      desc: "Currently signed in",
      icon: ShieldCheck,
      accent: "from-emerald-500 to-teal-600",
      iconBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Logged Out",
      value: loggedOutSessions,
      desc: "Ended or revoked sessions",
      icon: ShieldOff,
      accent: "from-neutral-400 to-neutral-600",
      iconBg: "bg-neutral-100 text-neutral-600 border-neutral-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <Card
            key={kpi.title}
            className="relative overflow-hidden py-0 gap-0 rounded-[5px] bg-white/95 border border-neutral-200/90 shadow-2xs hover:shadow-md hover:border-neutral-300/90 hover:-translate-y-0.5 transition-all duration-200 flex flex-row"
          >
            {/* Left Accent Gradient Bar */}
            <div className={`w-1 shrink-0 bg-gradient-to-b ${kpi.accent}`} />

            <div className="p-4 flex-1 flex flex-col justify-between">
              {/* Header line: Title & Icon badge */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 truncate">
                  {kpi.title}
                </span>
                <div className={`p-1.5 rounded-md border shrink-0 ${kpi.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Metric value */}
              <div className="flex items-baseline justify-between gap-2 mt-2">
                <span className="text-2xl font-bold tracking-tight text-neutral-900 font-mono">
                  {kpi.value}
                </span>
              </div>

              {/* Subtitle / Context label */}
              <p className="text-[11px] text-neutral-500 mt-1 truncate">
                {kpi.desc}
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
