"use client";

import React, { useEffect, useState } from "react";
import { getAuthToken } from "@/app/api/api";
import {
  getMyLibrary,
  type LibraryResponse,
  type LibrarySortOption,
} from "@/app/Service/LibraryService";
import LibraryHeader from "./LibraryHeader";
import CurrentlyReading from "./CurrentlyReading";
import FinishedBooks from "./FinishedBooks";

const EMPTY_LIBRARY: LibraryResponse = {
  primaryReading: null,
  secondaryReadings: [],
  activeSessionsCount: 0,
  completedBooks: [],
};

function MyLibraryComponent() {
  const [sort, setSort] = useState<LibrarySortOption>("recent");
  const [library, setLibrary] = useState<LibraryResponse>(EMPTY_LIBRARY);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    if (!getAuthToken()) {
      setIsLoading(false);
      return;
    }

    getMyLibrary(sort)
      .then((data) => {
        if (isMounted) {
          setLibrary(data);
        }
      })
      .catch(() => {
        // Keep empty state on error
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [sort]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_70%_0%,rgba(99,102,241,0.14),transparent_32%),linear-gradient(180deg,#090f1e_0%,#070c18_100%)] text-white p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        <LibraryHeader
          sort={sort}
          onSortChange={(nextSort) => {
            setIsLoading(true);
            setSort(nextSort);
          }}
        />
        <CurrentlyReading
          primaryReading={library.primaryReading}
          secondaryReadings={library.secondaryReadings}
          activeSessionsCount={library.activeSessionsCount}
          isLoading={isLoading}
        />
        <FinishedBooks
          books={library.completedBooks}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

export default MyLibraryComponent;
