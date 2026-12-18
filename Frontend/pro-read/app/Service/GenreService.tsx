import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export type GenreItem = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  cover_pic: string | null;
  stories_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export const getGenres = async (): Promise<{ genres: GenreItem[] }> => {
  const response = await axiosInstance.get<{ genres: GenreItem[] }>(
    API_ENDPOINTS.genres.base
  );
  return response.data;
};

export const getTopGenres = async (): Promise<{ genres: GenreItem[] }> => {
  const response = await axiosInstance.get<{ genres: GenreItem[] }>(
    API_ENDPOINTS.genres.top
  );
  return response.data;
};
