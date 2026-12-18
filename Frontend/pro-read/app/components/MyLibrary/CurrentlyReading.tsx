import type { LibraryBookItem } from "@/app/Service/LibraryService";
import ActivityPanel from "./ActivityPanel";
import ReadingCard from "./ReadingCard";

type CurrentlyReadingProps = {
  primaryReading: LibraryBookItem | null;
  secondaryReadings: LibraryBookItem[];
  activeSessionsCount: number;
  isLoading: boolean;
};

export default function CurrentlyReading({
  primaryReading,
  secondaryReadings,
  activeSessionsCount,
  isLoading,
}: CurrentlyReadingProps) {
  return (
    <>
      <div className="flex w-full justify-between items-center">
        <h1
          style={{ fontFamily: "Manrope, sans-serif" }}
          className="text-2xl font-bold"
        >
          Currently Reading
        </h1>
        <p style={{ fontFamily: "Manrope, sans-serif" }} className="text-sm text-[#C1C1FF]">
          {activeSessionsCount} Active {activeSessionsCount === 1 ? "Session" : "Sessions"}
        </p>
      </div>
      {isLoading ? (
        <div className="rounded-lg bg-[#1A1D22] p-8 text-center text-sm text-gray-400">
          Loading your active readings...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ReadingCard item={primaryReading} />
          <ActivityPanel items={secondaryReadings} />
        </div>
      )}
    </>
  );
}
