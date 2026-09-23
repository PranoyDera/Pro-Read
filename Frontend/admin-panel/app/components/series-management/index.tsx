"use client";

import React, { useMemo, useState } from "react";
import { Search, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { SeriesTable } from "./series-table";
import { SeriesViewModal } from "./series-view-modal";
import {
  AdminSeries,
  getAllSeries,
  deleteSeries as apiDeleteSeries,
} from "@/app/service/series-service";
import { toast } from "@/app/components/ui/toast";

export interface SeriesItem {
  id: number;
  title: string;
  author: {
    name: string;
    email: string;
    avatar?: string;
  };
  genre: string;
  coverPic: string | null;
  description: string | null;
  storiesCount: number;
  createdAt: string;
}

const mapAdminSeriesToSeriesItem = (s: AdminSeries): SeriesItem => ({
  id: s.id,
  title: s.title,
  author: {
    name: s.author_name || "Unknown Author",
    email: s.author_email || "N/A",
    avatar: s.author_profile_pic || undefined,
  },
  genre: s.genre || "General",
  coverPic: s.cover_pic || null,
  description: s.description || null,
  storiesCount: Number(s.stories_count || 0),
  createdAt: s.created_at ? new Date(s.created_at).toISOString().split("T")[0] : "N/A",
});

export default function SeriesManagementComponent() {
  const [seriesList, setSeriesList] = useState<SeriesItem[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedSeries, setSelectedSeries] = useState<number[]>([]);
  const [viewingSeriesId, setViewingSeriesId] = useState<number | null>(null);

  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch series from Backend API using server-side pagination
  const fetchSeries = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAllSeries({
        page: currentPage,
        limit: pageSize,
        search: debouncedSearch.trim() || undefined,
        genre: genreFilter !== "all" ? genreFilter : undefined,
      });

      const mapped = (res.series || []).map(mapAdminSeriesToSeriesItem);
      setSeriesList(mapped);

      if (res.pagination) {
        setTotalItems(res.pagination.total);
        setTotalPages(Math.max(1, res.pagination.totalPages));
      } else {
        setTotalItems(mapped.length);
        setTotalPages(Math.max(1, Math.ceil(mapped.length / pageSize)));
      }
    } catch (error: any) {
      toast.add({
        title: "Failed to load series",
        description: error.message || "Could not retrieve series list.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, genreFilter]);

  React.useEffect(() => {
    fetchSeries();
  }, [fetchSeries]);

  // Available unique genres
  const genres = useMemo(() => {
    const list = [
      "Fantasy",
      "Cyberpunk",
      "Sci-Fi",
      "Mystery",
      "Thriller",
      "Romance",
      "Historical",
      "Horror",
      "Adventure",
      "Drama",
      "Fiction",
      "Non-Fiction",
    ];
    // Also include any other genres found in loaded series
    seriesList.forEach((s) => {
      if (s.genre && !list.includes(s.genre)) {
        list.push(s.genre);
      }
    });
    return list;
  }, [seriesList]);

  // Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedSeries(seriesList.map((s) => s.id));
    } else {
      setSelectedSeries([]);
    }
  };

  const handleSelectRow = (id: number) => {
    setSelectedSeries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Delete handler
  const handleDelete = async (id: number) => {
    const targetSeries = seriesList.find((s) => s.id === id);
    if (
      !confirm(
        `Are you sure you want to delete "${targetSeries?.title || "this series"}"? Stories inside will become standalone.`
      )
    ) {
      return;
    }

    try {
      await apiDeleteSeries(id);
      setSeriesList((prev) => prev.filter((s) => s.id !== id));
      setSelectedSeries((prev) => prev.filter((item) => item !== id));
      toast.add({
        title: "Series Deleted",
        description: "Series was removed successfully.",
        type: "success",
        timeout: 3000,
      });
      fetchSeries();
    } catch (error: any) {
      toast.add({
        title: "Delete Failed",
        description: error.message || "Failed to delete series.",
        type: "error",
        timeout: 4000,
      });
    }
  };

  // Batch delete handler
  const handleBatchDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete ${selectedSeries.length} selected series? Stories inside will become standalone.`
      )
    ) {
      return;
    }

    try {
      await Promise.all(selectedSeries.map((id) => apiDeleteSeries(id)));
      setSeriesList((prev) => prev.filter((s) => !selectedSeries.includes(s.id)));
      setSelectedSeries([]);
      toast.add({
        title: "Series Deleted",
        description: `${selectedSeries.length} series deleted successfully.`,
        type: "success",
        timeout: 3000,
      });
      fetchSeries();
    } catch (error: any) {
      toast.add({
        title: "Batch Delete Error",
        description: error.message || "Failed to delete some selected series.",
        type: "error",
        timeout: 4000,
      });
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-white p-6 font-sans text-neutral-900">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-neutral-300">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">Series Management</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full border border-neutral-300 bg-neutral-100 text-neutral-900 font-mono font-semibold">
              {totalItems} total
            </span>
          </div>
          <p className="text-sm text-neutral-700 mt-1 font-normal">
            Monitor, moderate, and manage user-created multi-chapter series and story collections.
          </p>
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchInput("");
              setDebouncedSearch("");
              setGenreFilter("all");
              setCurrentPage(1);
            }}
            disabled={isLoading}
            className="border-neutral-400 bg-white text-neutral-900 hover:bg-neutral-100 hover:text-neutral-950 shadow-xs cursor-pointer font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-neutral-700 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          {selectedSeries.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBatchDelete}
              className="bg-red-600 text-white hover:bg-red-700 shadow-xs cursor-pointer font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected ({selectedSeries.length})
            </Button>
          )}
        </div>
      </div>

      {/* Filter and search toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-4">
        {/* Search */}
        <div className="w-full sm:w-80 relative">
          <Search className="w-4 h-4 text-neutral-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search by series title, author, email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-9 bg-white border-neutral-350 text-neutral-950 placeholder:text-neutral-500 shadow-2xs focus-visible:ring-2 focus-visible:ring-neutral-400/25 focus-visible:border-neutral-400"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {/* Genre Filter */}
          <Select
            value={genreFilter}
            onValueChange={(val) => {
              if (val !== null) {
                setGenreFilter(val);
                setCurrentPage(1);
              }
            }}
          >
            <SelectTrigger className="h-9 min-w-[130px] rounded-[5px] border-neutral-350 bg-white px-3 text-xs text-neutral-900 font-medium shadow-2xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white border border-neutral-300 shadow-md text-xs text-neutral-900">
              <SelectItem value="all">All Genres</SelectItem>
              {genres.map((genre) => (
                <SelectItem key={genre} value={genre}>
                  {genre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Series Table Component */}
      <SeriesTable
        paginatedSeries={seriesList}
        selectedSeries={selectedSeries}
        totalItems={totalItems}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        isLoading={isLoading}
        handleSelectAll={handleSelectAll}
        handleSelectRow={handleSelectRow}
        handleDelete={handleDelete}
        onViewSeries={(id) => setViewingSeriesId(id)}
        setPageSize={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        setCurrentPage={setCurrentPage}
      />

      {/* Series View Modal */}
      <SeriesViewModal
        seriesId={viewingSeriesId}
        isOpen={viewingSeriesId !== null}
        onClose={() => setViewingSeriesId(null)}
        onSeriesUpdated={fetchSeries}
      />
    </div>
  );
}
