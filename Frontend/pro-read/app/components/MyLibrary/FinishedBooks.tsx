import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LibraryBookItem } from "@/app/Service/LibraryService";
import BookCard from "./BookCard";
import { Button } from "../ui/Button";

type FinishedBooksProps = {
  books: LibraryBookItem[];
  isLoading: boolean;
};

export default function FinishedBooks({ books, isLoading }: FinishedBooksProps) {
  const renderBooks = () => {
    if (isLoading) {
      return (
        <div className="rounded-lg bg-[#1A1D22] p-8 text-center text-sm text-gray-400">
          Loading completed stories...
        </div>
      );
    }

    if (books.length === 0) {
      return (
        <div className="rounded-lg bg-[#1A1D22] p-8 text-center">
          <p className="text-base font-medium text-white">No completed stories yet</p>
          <p className="mt-1 text-sm text-gray-400">
            Stories you finish reading will be showcased here.
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        {books.map((book) => (
          <BookCard
            key={book.id}
            id={book.id}
            title={book.title}
            author={book.author}
            cover={book.cover}
            genre={book.genre}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="w-full text-white">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-2xl font-bold"
          >
            Completed Masterpieces
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            Triumphs of intellect and literary exploration.
          </p>
        </div>

        <Link href="/history">
          <Button
            style={{ fontFamily: "Manrope, sans-serif" }}
            className="text-sm bg-inherit text-[#C1C1FF] flex cursor-pointer"
          >
            View All <ArrowRight />
          </Button>
        </Link>
      </div>

      {renderBooks()}
    </div>
  );
}
