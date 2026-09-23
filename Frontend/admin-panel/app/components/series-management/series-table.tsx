"use client";

import React, { useMemo } from "react";
import {
  Eye,
  Trash2,
  Layers,
  Calendar,
  BookOpen,
  Library,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ReusableTable, ColumnDef } from "@/app/components/ui/reusable-table";
import { SeriesItem } from "./index";

export interface SeriesTableProps {
  paginatedSeries: SeriesItem[];
  selectedSeries: number[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isLoading?: boolean;
  handleSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSelectRow: (id: number) => void;
  handleDelete: (id: number) => void;
  onViewSeries: (id: number) => void;
  setPageSize: (size: number) => void;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

export function SeriesTable({
  paginatedSeries,
  selectedSeries,
  totalItems,
  currentPage,
  totalPages,
  pageSize,
  isLoading = false,
  handleSelectAll,
  handleSelectRow,
  handleDelete,
  onViewSeries,
  setPageSize,
  setCurrentPage,
}: SeriesTableProps) {
  const columns = useMemo<ColumnDef<SeriesItem>[]>(
    () => [
      {
        id: "title",
        header: "Series",
        headerClassName: "text-neutral-800 font-semibold",
        cellClassName: "max-w-xs",
        cell: (series) => (
          <div className="flex items-center gap-3">
            {series.coverPic ? (
              <div className="w-10 h-12 rounded overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0">
                <img
                  src={series.coverPic}
                  alt={series.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-12 rounded border border-neutral-200 bg-neutral-100 flex items-center justify-center shrink-0 text-neutral-400">
                <Layers className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-semibold text-neutral-950 truncate">
                <span className="truncate">{series.title}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-600 mt-0.5">
                <span className="inline-flex items-center gap-1 font-medium">
                  <BookOpen className="w-3 h-3 text-neutral-500" />
                  {series.storiesCount} {series.storiesCount === 1 ? "story" : "stories"}
                </span>
                <span>•</span>
                <span className="font-mono text-neutral-500">#{series.id}</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "author",
        header: "Author",
        headerClassName: "text-neutral-800 font-semibold",
        cell: (series) => (
          <div>
            <div className="text-sm font-semibold text-neutral-900">
              {series.author.name}
            </div>
            <div className="text-xs text-neutral-600 truncate max-w-[180px]">
              {series.author.email}
            </div>
          </div>
        ),
      },
      {
        id: "genre",
        header: "Genre",
        headerClassName: "text-neutral-800 font-semibold",
        cell: (series) => (
          <span className="inline-block rounded border border-neutral-300 bg-neutral-100 px-2.5 py-1 text-xs text-neutral-800 font-medium">
            {series.genre}
          </span>
        ),
      },
      {
        id: "storiesCount",
        header: "Stories Included",
        headerClassName: "text-neutral-800 font-semibold",
        cell: (series) => (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-neutral-50 px-2.5 py-0.5 text-xs font-mono font-semibold text-neutral-800">
              <Layers className="w-3 h-3 text-neutral-500" />
              {series.storiesCount} / 10
            </span>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        headerClassName: "text-neutral-800 font-semibold",
        cell: () => (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Active
          </span>
        ),
      },
      {
        id: "createdAt",
        header: "Created",
        headerClassName: "text-neutral-800 font-semibold",
        cellClassName: "text-xs text-neutral-700 font-mono font-medium",
        cell: (series) => (
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            <span>{series.createdAt}</span>
          </div>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        headerClassName: "text-right text-neutral-800 font-semibold",
        cellClassName: "text-right",
        cell: (series) => (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onViewSeries(series.id)}
              className="text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100 cursor-pointer"
              title="View Series Details & Stories"
            >
              <Eye className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => handleDelete(series.id)}
              className="text-neutral-600 hover:text-red-600 hover:bg-red-50 cursor-pointer"
              title="Delete Series"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleDelete, onViewSeries]
  );

  return (
    <ReusableTable<SeriesItem>
      columns={columns}
      data={paginatedSeries}
      rowKey={(series) => series.id}
      selectedRowKeys={selectedSeries}
      onSelectRow={(id) => handleSelectRow(Number(id))}
      onSelectAll={handleSelectAll}
      isAllSelected={
        paginatedSeries.length > 0 &&
        paginatedSeries.every((s) => selectedSeries.includes(s.id))
      }
      isLoading={isLoading}
      emptyMessage="No series found"
      emptySubMessage="Try clearing search filters or check back later."
      emptyIcon={<Library className="w-8 h-8 text-neutral-400" />}
      pagination={{
        currentPage,
        totalPages,
        pageSize,
        totalItems,
        pageSizeOptions: [5, 10, 20],
        onPageChange: (page) => setCurrentPage(page),
        onPageSizeChange: (size) => setPageSize(size),
      }}
    />
  );
}
