"use client";

import React, { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { toast } from "@/app/components/ui/toast";
import {
  AdminSessionItem,
  getAllSessions,
  logoutUserSession,
} from "@/app/service/session-service";
import { SessionManagementKpi } from "./session-management-kpi";
import { SessionTable } from "./session-table";

export default function SessionManagement() {
  const [sessions, setSessions] = useState<AdminSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const fetchSessions = async () => {
    try {
      setIsLoading(true);
      const data = await getAllSessions();
      setSessions(data.sessions || []);
    } catch (error: any) {
      toast.add({
        title: "Load Failed",
        description: error?.message || "Failed to load sessions",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    getAllSessions()
      .then((data) => {
        if (isMounted) {
          setSessions(data.sessions || []);
        }
      })
      .catch((error: any) => {
        if (isMounted) {
          toast.add({
        title: "Load Failed",
        description: error?.message || "Failed to load sessions",
        type: "error",
        timeout: 4000,
      });
        }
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

  const handleForceLogout = async (sessionId: number) => {
    try {
      setRevokingId(sessionId);
      const res = await logoutUserSession(sessionId);
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, ...res.session } : s))
      );
      toast.add({
        title: "Session Logged Out",
        description: "User session logged out",
        type: "success",
        timeout: 3000,
      });
    } catch (error: any) {
      toast.add({
        title: "Logout Failed",
        description: error?.message || "Failed to log out session",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setRevokingId(null);
    }
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((session) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && session.is_active) ||
        (statusFilter === "inactive" && !session.is_active);

      const matchesSearch =
        !q ||
        session.user_name?.toLowerCase().includes(q) ||
        session.user_email?.toLowerCase().includes(q) ||
        session.device_info?.toLowerCase().includes(q) ||
        session.ip_address?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [sessions, searchQuery, statusFilter]);

  const activeCount = useMemo(
    () => sessions.filter((s) => s.is_active).length,
    [sessions]
  );

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-white p-6 font-sans text-neutral-900 space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-neutral-300">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
              Session Management
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full border border-neutral-300 bg-neutral-100 text-neutral-900 font-mono font-semibold">
              {sessions.length} total
            </span>
          </div>
          <p className="text-sm text-neutral-700 mt-1 font-normal">
            Monitor active and past user sessions across all devices.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void fetchSessions()}
          disabled={isLoading}
          className="self-start md:self-auto border-neutral-400 bg-white text-neutral-900 hover:bg-neutral-100 hover:text-neutral-950 shadow-xs cursor-pointer font-medium"
        >
          <RefreshCw
            className={`mr-1.5 w-3.5 h-3.5 text-neutral-700 ${
              isLoading ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <SessionManagementKpi
        totalSessions={sessions.length}
        activeSessions={activeCount}
        loggedOutSessions={sessions.length - activeCount}
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by user, email, device, or IP..."
            className="pl-9 border-neutral-300 bg-white text-neutral-900"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(val: "all" | "active" | "inactive") => setStatusFilter(val)}
        >
          <SelectTrigger className="h-9 min-w-[130px] w-full sm:w-auto rounded-[5px] border-neutral-350 bg-white px-3 text-xs text-neutral-900 font-medium shadow-2xs">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-neutral-300 shadow-md text-xs text-neutral-900">
            <SelectItem value="all">All Sessions</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="inactive">Logged Out</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reusable Table */}
      <SessionTable
        sessions={filteredSessions}
        isLoading={isLoading}
        revokingId={revokingId}
        onForceLogout={(id) => void handleForceLogout(id)}
      />
    </div>
  );
}
