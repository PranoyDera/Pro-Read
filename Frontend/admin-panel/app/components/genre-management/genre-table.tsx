"use client";

import React, { useMemo } from "react";
import { Pencil, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ReusableTable, ColumnDef } from "@/app/components/ui/reusable-table";
import { AdminGenre } from "@/app/service/genre-service";

interface GenreTableProps {
  genres: AdminGenre[];
  isLoading: boolean;
  deletingId: number | null;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  onEdit: (genre: AdminGenre) => void;
  onDelete: (id: number) => void;
}

export function GenreTable({
  genres,
  isLoading,
  deletingId,
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  setCurrentPage,
  setPageSize,
  onEdit,
  onDelete,
}: GenreTableProps) {
  const columns = useMemo<ColumnDef<AdminGenre>[]>(
    () => [
      {
        id: "name",
        header: "Genre",
        cell: (genre) => (
          <div className="flex items-center gap-3">
            {genre.cover_pic ? (
              <img
                src={genre.cover_pic}
                alt={genre.name}
                className="h-9 w-9 rounded-md border border-neutral-200 object-cover shrink-0"
              />
            ) : null}
            <div>
              <div className="font-medium text-neutral-950">{genre.name}</div>
              <div className="font-mono text-xs text-neutral-500">{genre.slug}</div>
            </div>
          </div>
        ),
      },
      {
        id: "description",
        header: "Description",
        cell: (genre) => (
          <span className="block max-w-[320px] truncate text-xs text-neutral-600">
            {genre.description || "—"}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (genre) =>
          genre.is_active ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
              <XCircle className="h-3.5 w-3.5" />
              Inactive
            </span>
          ),
      },
      {
        id: "stories_count",
        header: "Stories Count",
        cell: (genre) => (
          <span className="block max-w-[320px] truncate text-xs text-neutral-600">
            {genre.stories_count ?? 0}
          </span>
        ),
      },
      {
        id: "created_at",
        header: "Created",
        cell: (genre) => (
          <span className="text-xs text-neutral-600">
            {new Date(genre.created_at).toLocaleDateString()}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        headerClassName: "text-center",
        className: "text-center",
        cell: (genre) => (
          <div className="flex items-center justify-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit(genre)}
              className="h-8 border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100 cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={deletingId === genre.id}
              onClick={() => onDelete(genre.id)}
              className="h-8 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    [deletingId, onEdit, onDelete]
  );

  return (
    <ReusableTable
      columns={columns}
      data={genres}
      rowKey={(genre) => genre.id}
      isLoading={isLoading}
      emptyMessage="No genres found."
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
