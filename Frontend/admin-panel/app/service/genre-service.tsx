import axiosInstance from "./config";

export interface AdminGenre {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  cover_pic: string | null;
  stories_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GenrePayload {
  name: string;
  description?: string | null;
  coverPic?: string | null;
  isActive?: boolean;
}

export const getAllGenres = async (): Promise<{ genres: AdminGenre[] }> => {
  const response = await axiosInstance.get<{ genres: AdminGenre[] }>("/api/genres");
  return response.data;
};

export const createGenre = async (
  payload: GenrePayload
): Promise<{ message: string; genre: AdminGenre }> => {
  const response = await axiosInstance.post<{ message: string; genre: AdminGenre }>(
    "/api/genres",
    payload
  );
  return response.data;
};

export const updateGenre = async (
  id: number,
  payload: Partial<GenrePayload>
): Promise<{ message: string; genre: AdminGenre }> => {
  const response = await axiosInstance.put<{ message: string; genre: AdminGenre }>(
    `/api/genres/${id}`,
    payload
  );
  return response.data;
};

export const deleteGenre = async (
  id: number
): Promise<{ message: string; genre: AdminGenre }> => {
  const response = await axiosInstance.delete<{ message: string; genre: AdminGenre }>(
    `/api/genres/${id}`
  );
  return response.data;
};

export const getTopGenres = async (
  limit: number = 3
): Promise<{ genres: AdminGenre[] }> => {
  const response = await axiosInstance.get<{ genres: AdminGenre[] }>(`/api/genres/top?limit=${limit}`);
  return response.data;
};
