import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export type LibrarySortOption = "recent" | "title" | "author";

export type LibraryBookItem = {
  id: number;
  activityId: number;
  title: string;
  author: string;
  cover: string;
  genre: string;
  progress: number;
  pagesRead: number;
  totalPages: number;
  pagesRemaining: number;
  isCompleted: boolean;
  lastReadAt: string;
};

export type LibraryResponse = {
  primaryReading: LibraryBookItem | null;
  secondaryReadings: LibraryBookItem[];
  activeSessionsCount: number;
  completedBooks: LibraryBookItem[];
};

export const getMyLibrary = async (
  sort: LibrarySortOption = "recent"
): Promise<LibraryResponse> => {
  const response = await axiosInstance.get<LibraryResponse>(
    API_ENDPOINTS.library.base,
    { params: { sort } }
  );
  return response.data;
};

export const libraryService = {
  getMyLibrary,
};
