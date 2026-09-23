"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Database, TrendingUp, BookmarkCheck, ChevronDown, Check, Loader2 } from "lucide-react";
import { Input } from "@/app/components/ui/input";
import {
  getTopStoriesConfig,
  updateTopStoriesConfig,
  TopStoriesConfig,
  getPublishedStories,
  AdminStory,
} from "@/app/service/story-service";
import {
  getStaffPicksConfig,
  updateStaffPicks,
} from "@/app/service/staffselection-service";
import { toast } from "@/app/components/ui/toast";
import MdmCard from "./mdm-card";

export default function MasterDataComponent() {
  // --- Trending Stories State & Logic ---
  const [config, setConfig] = useState<TopStoriesConfig>({ days: 10, limit: 4 });
  const [originalConfig, setOriginalConfig] = useState<TopStoriesConfig>({
    days: 10,
    limit: 4,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // --- Staff Picks State & Logic ---
  const [staffPickLimit, setStaffPickLimit] = useState<number>(3);
  const [originalStaffPickLimit, setOriginalStaffPickLimit] = useState<number>(3);
  const [selectedStoryIds, setSelectedStoryIds] = useState<number[]>([]);
  const [originalSelectedStoryIds, setOriginalSelectedStoryIds] = useState<number[]>([]);
  const [publishedStories, setPublishedStories] = useState<AdminStory[]>([]);
  const [isStaffLoading, setIsStaffLoading] = useState<boolean>(true);
  const [isStoriesLoading, setIsStoriesLoading] = useState<boolean>(false);
  const [isStaffSaving, setIsStaffSaving] = useState<boolean>(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Fetch Trending Stories Config
  const fetchTrendingConfig = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getTopStoriesConfig();
      setConfig(data);
      setOriginalConfig(data);
    } catch (error: any) {
      toast.add({
        title: "Failed to load configuration",
        description: error.message || "Could not fetch trending configuration.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch Staff Picks Configuration from Backend DB on initial mount
  const fetchStaffPicksConfig = useCallback(async () => {
    setIsStaffLoading(true);
    try {
      const staffData = await getStaffPicksConfig();
      const limit = staffData.limit ?? 3;
      const pickedIds = staffData.stories.map((s) => s.story_id);

      setStaffPickLimit(limit);
      setOriginalStaffPickLimit(limit);
      setSelectedStoryIds(pickedIds);
      setOriginalSelectedStoryIds(pickedIds);
    } catch (error: any) {
      toast.add({
        title: "Failed to load staff picks",
        description: error.message || "Could not fetch staff picks from database.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsStaffLoading(false);
    }
  }, []);

  // Fetch published stories on demand when dropdown is opened
  const fetchStoriesForSelection = useCallback(async () => {
    setIsStoriesLoading(true);
    try {
      const storiesData = await getPublishedStories({ limit: 100 });
      setPublishedStories(storiesData.stories || []);
    } catch (error: any) {
      toast.add({
        title: "Failed to fetch stories",
        description: error.message || "Could not load available stories.",
        type: "error",
        timeout: 3000,
      });
    } finally {
      setIsStoriesLoading(false);
    }
  }, []);

  const handleDropdownToggle = () => {
    const nextState = !isDropdownOpen;
    setIsDropdownOpen(nextState);
    if (nextState) {
      fetchStoriesForSelection();
    }
  };

  useEffect(() => {
    fetchTrendingConfig();
    fetchStaffPicksConfig();
  }, [fetchTrendingConfig, fetchStaffPicksConfig]);

  // --- Trending Handlers ---
  const hasTrendingChanges =
    config.days !== originalConfig.days || config.limit !== originalConfig.limit;

  const handleTrendingSave = async () => {
    if (config.days <= 0 || isNaN(config.days)) {
      toast.add({
        title: "Invalid Days",
        description: "Duration days must be a positive integer greater than 0.",
        type: "error",
        timeout: 3000,
      });
      return;
    }

    if (config.limit <= 0 || isNaN(config.limit)) {
      toast.add({
        title: "Invalid Limit",
        description: "Story count limit must be a positive integer greater than 0.",
        type: "error",
        timeout: 3000,
      });
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateTopStoriesConfig({
        days: Number(config.days),
        limit: Number(config.limit),
      });

      setConfig(res.config);
      setOriginalConfig(res.config);

      toast.add({
        title: "Configuration Saved",
        description: `Trending configuration updated: ${res.config.limit} stories over the last ${res.config.days} days.`,
        type: "success",
        timeout: 3500,
      });
    } catch (error: any) {
      toast.add({
        title: "Save Failed",
        description: error.message || "Could not update trending configuration.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTrendingReset = () => {
    setConfig(originalConfig);
  };

  // --- Staff Picks Handlers ---
  const hasStaffPicksChanges =
    staffPickLimit !== originalStaffPickLimit ||
    selectedStoryIds.length !== originalSelectedStoryIds.length ||
    selectedStoryIds.some((id, idx) => id !== originalSelectedStoryIds[idx]);

  const handleToggleStory = (storyId: number) => {
    if (selectedStoryIds.includes(storyId)) {
      // Deselect
      setSelectedStoryIds((prev) => prev.filter((id) => id !== storyId));
    } else {
      // Check limit before selecting
      if (selectedStoryIds.length >= staffPickLimit) {
        toast.add({
          title: "Limit Reached",
          description: `Cannot select more than ${staffPickLimit} stories. Increase the display limit first or deselect an existing story.`,
          type: "error",
          timeout: 3000,
        });
        return;
      }
      setSelectedStoryIds((prev) => [...prev, storyId]);
    }
  };

  const handleStaffPicksSave = async () => {
    if (staffPickLimit <= 0 || isNaN(staffPickLimit)) {
      toast.add({
        title: "Invalid Limit",
        description: "Staff pick limit must be a positive integer greater than 0.",
        type: "error",
        timeout: 3000,
      });
      return;
    }

    setIsStaffSaving(true);
    try {
      const response = await updateStaffPicks({
        limit: Number(staffPickLimit),
        storyIds: selectedStoryIds,
      });

      const newLimit = response.config?.limit ?? staffPickLimit;
      const newPickedIds = response.staffPicks?.map((s) => s.story_id) || selectedStoryIds;

      setStaffPickLimit(newLimit);
      setOriginalStaffPickLimit(newLimit);
      setSelectedStoryIds(newPickedIds);
      setOriginalSelectedStoryIds(newPickedIds);

      toast.add({
        title: "Staff Picks Saved",
        description: `Configured ${newPickedIds.length} stories with display limit of ${newLimit}.`,
        type: "success",
        timeout: 3500,
      });
    } catch (error: any) {
      toast.add({
        title: "Save Failed",
        description: error.message || "Could not save staff picks to database.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsStaffSaving(false);
    }
  };

  const handleStaffPicksReset = () => {
    setStaffPickLimit(originalStaffPickLimit);
    setSelectedStoryIds([...originalSelectedStoryIds]);
    setIsDropdownOpen(false);
  };

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-white p-6 font-sans text-neutral-900">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-neutral-300">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-950 text-white flex items-center justify-center shadow-xs">
              <Database className="w-4 h-4" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
              Master Data Management
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full border border-neutral-300 bg-neutral-100 text-neutral-800 font-mono font-semibold">
              Global Config
            </span>
          </div>
          <p className="text-sm text-neutral-600 mt-1 font-normal">
            Control platform algorithms, curation parameters, reading window thresholds, and dynamic feeds.
          </p>
        </div>
      </div>

      {/* Main Form Content / Cards Grid */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
        {/* 1. Trending Stories Configuration Card */}
        <MdmCard
          title="Trending in the sanctuary configuration"
          icon={<TrendingUp className="w-3.5 h-3.5" />}
          badge="Active"
          badgeVariant="success"
          isLoading={isLoading}
          hasChanges={hasTrendingChanges}
          isSaving={isSaving}
          onSave={handleTrendingSave}
          onReset={handleTrendingReset}
          presets={[
            {
              label: "24h",
              isActive: config.days === 1 && config.limit === 4,
              onClick: () => setConfig({ days: 1, limit: 4 }),
            },
            {
              label: "3d",
              isActive: config.days === 3 && config.limit === 4,
              onClick: () => setConfig({ days: 3, limit: 4 }),
            },
            {
              label: "7d",
              isActive: config.days === 7 && config.limit === 4,
              onClick: () => setConfig({ days: 7, limit: 4 }),
            },
            {
              label: "10d",
              isActive: config.days === 10 && config.limit === 4,
              onClick: () => setConfig({ days: 10, limit: 4 }),
            },
            {
              label: "30d",
              isActive: config.days === 30 && config.limit === 4,
              onClick: () => setConfig({ days: 30, limit: 4 }),
            },
            {
              label: "14d (8 stories)",
              isActive: config.days === 14 && config.limit === 8,
              onClick: () => setConfig({ days: 14, limit: 8 }),
            },
          ]}
        >
          <div className="grid grid-cols-2 gap-3">
            {/* Duration Field */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-700 flex items-center justify-between">
                <span>Window (Days)</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  {originalConfig.days}d
                </span>
              </label>
              <Input
                type="number"
                min="1"
                max="365"
                disabled={isLoading || isSaving}
                value={config.days}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    days: parseInt(e.target.value, 10) || 0,
                  }))
                }
                className="h-7 text-xs bg-white border-neutral-200 px-2 text-neutral-900 focus-visible:ring-neutral-400"
                placeholder="e.g. 10"
              />
            </div>

            {/* Story Limit Field */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-700 flex items-center justify-between">
                <span>Story Limit</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  {originalConfig.limit}
                </span>
              </label>
              <Input
                type="number"
                min="1"
                max="50"
                disabled={isLoading || isSaving}
                value={config.limit}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    limit: parseInt(e.target.value, 10) || 0,
                  }))
                }
                className="h-7 text-xs bg-white border-neutral-200 px-2 text-neutral-900 focus-visible:ring-neutral-400"
                placeholder="e.g. 4"
              />
            </div>
          </div>
        </MdmCard>

        {/* 2. Staff Picks Configuration Card */}
        <MdmCard
          title="Staff picks configuration"
          icon={<BookmarkCheck className="w-3.5 h-3.5" />}
          badge="Active"
          badgeVariant="success"
          isLoading={isStaffLoading}
          hasChanges={hasStaffPicksChanges}
          isSaving={isStaffSaving}
          onSave={handleStaffPicksSave}
          onReset={handleStaffPicksReset}
          presets={[
            {
              label: "Top 2",
              isActive: staffPickLimit === 2,
              onClick: () => setStaffPickLimit(2),
            },
            {
              label: "Top 3 (Default)",
              isActive: staffPickLimit === 3,
              onClick: () => setStaffPickLimit(3),
            },
            {
              label: "Top 4",
              isActive: staffPickLimit === 4,
              onClick: () => setStaffPickLimit(4),
            },
            {
              label: "Top 6",
              isActive: staffPickLimit === 6,
              onClick: () => setStaffPickLimit(6),
            },
          ]}
        >
          <div className="grid grid-cols-2 gap-3">
            {/* Display Limit Field */}
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-700 flex items-center justify-between">
                <span>Display Limit</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  Saved: {originalStaffPickLimit}
                </span>
              </label>
              <Input
                type="number"
                min="1"
                max="20"
                disabled={isStaffSaving || isStaffLoading}
                value={staffPickLimit}
                onChange={(e) =>
                  setStaffPickLimit(parseInt(e.target.value, 10) || 0)
                }
                className="h-7 text-xs bg-white border-neutral-200 px-2 text-neutral-900 focus-visible:ring-neutral-400"
                placeholder="e.g. 3"
              />
            </div>

            {/* Custom Multi-Select Dropdown with Trigger Count and Selected Checkmarks */}
            <div className="space-y-1 relative" ref={dropdownRef}>
              <label className="text-[11px] font-medium text-neutral-700 flex items-center justify-between">
                <span>Selected Stories</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  Max: {staffPickLimit}
                </span>
              </label>

              {/* Dropdown Trigger */}
              <button
                type="button"
                disabled={isStaffSaving || isStaffLoading}
                onClick={handleDropdownToggle}
                className={`h-7 w-full flex items-center justify-between px-2 text-xs bg-white border rounded text-left transition cursor-pointer disabled:opacity-50 ${
                  isDropdownOpen
                    ? "border-neutral-900 ring-1 ring-neutral-900"
                    : "border-neutral-200 hover:border-neutral-300"
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span className="font-medium text-neutral-900 truncate">
                    {selectedStoryIds.length === 0
                      ? "None selected"
                      : `${selectedStoryIds.length} of ${staffPickLimit} selected`}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-1">
                  {selectedStoryIds.length > 0 && (
                    <span className="text-[9px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-1 py-0.2 rounded-full font-mono">
                      {selectedStoryIds.length}
                    </span>
                  )}
                  {isStoriesLoading ? (
                    <Loader2 className="w-3 h-3 text-neutral-500 animate-spin" />
                  ) : (
                    <ChevronDown
                      className={`w-3 h-3 text-neutral-500 transition-transform duration-150 ${
                        isDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </div>
              </button>

              {/* Dropdown Popover Menu */}
              {isDropdownOpen && (
                <div className="absolute right-0 top-[calc(100%+4px)] z-50 w-64 max-w-[calc(100vw-2rem)] bg-white border border-neutral-200 rounded shadow-xl p-1 space-y-0.5 max-h-60 overflow-y-auto">
                  <div className="px-2 py-1 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider border-b border-neutral-100 mb-1 flex items-center justify-between">
                    <span>Published Stories</span>
                    <span className="font-mono text-[9px] lowercase font-normal">
                      {selectedStoryIds.length}/{staffPickLimit} picked
                    </span>
                  </div>

                  {isStoriesLoading ? (
                    <div className="py-4 px-2 flex items-center justify-center gap-1.5 text-xs text-neutral-500">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-neutral-600" />
                      <span>Loading stories...</span>
                    </div>
                  ) : publishedStories.length === 0 ? (
                    <div className="py-3 px-2 text-center text-[11px] text-neutral-400">
                      No published stories available
                    </div>
                  ) : (
                    publishedStories.map((story) => {
                      const isSelected = selectedStoryIds.includes(story.id);
                      const isMaxReached =
                        !isSelected && selectedStoryIds.length >= staffPickLimit;

                      return (
                        <button
                          key={story.id}
                          type="button"
                          disabled={isMaxReached}
                          onClick={() => handleToggleStory(story.id)}
                          className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-center justify-between transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isSelected
                              ? "bg-slate-100/90 text-slate-900 font-medium"
                              : "hover:bg-neutral-50 text-neutral-700"
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate text-xs leading-tight font-medium">
                              {story.title}
                            </p>
                            <p className="text-[10px] text-neutral-400 truncate leading-tight mt-0.5">
                              {story.author_name || "Unknown Author"} • {story.genre || "General"}
                            </p>
                          </div>

                          {/* Checkbox indicator */}
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? "bg-slate-900 border-slate-900 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </MdmCard>
      </div>
    </div>
  );
}
