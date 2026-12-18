"use client";

import Link from "next/link";
import type { LibraryBookItem } from "@/app/Service/LibraryService";

type ActivityPanelProps = {
  items: LibraryBookItem[];
};

export default function ActivityPanel({ items }: ActivityPanelProps) {
  if (items.length === 0) {
    return (
      <div className="w-full lg:max-w-md rounded-md p-5 bg-[#1D2023] flex flex-col justify-center">
        <p className="text-sm font-medium text-white">No secondary readings</p>
        <p className="mt-1 text-xs text-gray-400">
          Other stories you are actively reading will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full lg:max-w-md flex flex-row lg:flex-col gap-3 sm:gap-6">
      {items.map((item) => (
        <Link
          key={item.id}
          href={`/readStory/${item.id}`}
          className="flex-1 min-w-0 rounded-md p-3.5 sm:p-5 bg-[#1D2023] hover:bg-[#23272b] transition-colors block"
        >
          {/* Top Section */}
          <div className="flex gap-4">
            {/* Cover */}
            <div className="w-14 h-20 rounded-md overflow-hidden bg-[#0C0E12] shrink-0">
              <img
                src={item.cover}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Text */}
            <div className="flex flex-col min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                {item.title}
              </h3>
              <p className="text-sm text-gray-400 truncate">{item.author}</p>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mt-6">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-[3px] bg-[#2F343B] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#BFAAFF] rounded-full"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-8 text-right">
                {item.progress}%
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
