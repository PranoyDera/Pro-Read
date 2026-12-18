import Link from "next/link";

type BookCardProps = {
  id: number;
  title: string;
  author: string;
  cover: string;
  genre?: string;
};

export default function BookCard({
  id,
  title,
  author,
  cover,
  genre,
}: BookCardProps) {
  return (
    <Link href={`/readStory/${id}`} className="w-full cursor-pointer group block">
      <div className="relative h-60 w-full rounded-2xl overflow-hidden">
        {/* Image */}
        <img
          src={cover}
          alt={title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Content */}
        <div className="absolute bottom-4 left-4 right-4">
          {/* Genre pill */}
          {genre && (
            <span className="inline-block text-[10px] px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-purple-200 uppercase tracking-wider mb-2">
              {genre}
            </span>
          )}

          {/* Title */}
          <h3
            className="text-white text-xl leading-tight line-clamp-2"
            style={{ fontFamily: "Noto Serif, serif" }}
          >
            {title}
          </h3>

          {/* Author */}
          <p className="text-xs text-gray-300 mt-1 truncate">{author}</p>
        </div>
      </div>
    </Link>
  );
}
