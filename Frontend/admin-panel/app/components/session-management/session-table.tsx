"use client";

import React, { useMemo } from "react";
import { LogOut, ShieldCheck, ShieldOff } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ReusableTable, ColumnDef } from "@/app/components/ui/reusable-table";
import { AdminSessionItem } from "@/app/service/session-service";

interface SessionTableProps {
  sessions: AdminSessionItem[];
  isLoading: boolean;
  revokingId: number | null;
  onForceLogout: (sessionId: number) => void;
}

const formatIp = (ip: string | null) => {
  if (!ip) return "—";
  const cleaned = ip.replace(/^::ffff:/, "");
  return cleaned === "::1" ? "127.0.0.1" : cleaned;
};

const formatDate = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
};

export function SessionTable({
  sessions,
  isLoading,
  revokingId,
  onForceLogout,
}: SessionTableProps) {
  const columns = useMemo<ColumnDef<AdminSessionItem>[]>(
    () => [
      {
        id: "user",
        header: "User",
        cell: (session) => (
          <div>
            <div className="font-medium text-neutral-950">{session.user_name}</div>
            <div className="text-xs text-neutral-500">{session.user_email}</div>
          </div>
        ),
      },
      {
        id: "device",
        header: "Device",
        cell: (session) => (
          <span className="block max-w-[240px] truncate text-xs text-neutral-600">
            {session.device_info || "Unknown"}
          </span>
        ),
      },
      {
        id: "ip_address",
        header: "IP Address",
        cell: (session) => (
          <span className="font-mono text-xs text-neutral-600">
            {formatIp(session.ip_address)}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (session) =>
          session.is_active ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
              <ShieldOff className="h-3.5 w-3.5" />
              Logged Out
            </span>
          ),
      },
      {
        id: "logged_in_at",
        header: "Logged In",
        cell: (session) => (
          <span className="text-xs text-neutral-600">
            {formatDate(session.logged_in_at)}
          </span>
        ),
      },
      {
        id: "logged_out_at",
        header: "Logged Out",
        cell: (session) => (
          <span className="text-xs text-neutral-600">
            {formatDate(session.logged_out_at)}
          </span>
        ),
      },
      {
        id: "action",
        header: "Action",
        className: "text-right",
        cell: (session) =>
          session.is_active ? (
            <Button
              size="sm"
              variant="destructive"
              disabled={revokingId === session.id}
              onClick={() => onForceLogout(session.id)}
              className="cursor-pointer"
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              {revokingId === session.id ? "Logging out..." : "Logout"}
            </Button>
          ) : (
            <span className="text-xs text-neutral-400">—</span>
          ),
      },
    ],
    [revokingId, onForceLogout]
  );

  return (
    <ReusableTable
      columns={columns}
      data={sessions}
      rowKey={(session) => session.id}
      isLoading={isLoading}
      emptyMessage="No sessions found."
    />
  );
}
