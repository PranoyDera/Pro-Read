import { API_BASE_URL } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export type SeriesItem = {
  id: number;
  author_id: number;
  title: string;
  description: string | null;
  cover_pic: string | null;
  genre: string;
  stories_count?: number;
  total_stories?: number;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
  author_name?: string;
  author_profile_pic?: string | null;
  stories?: any[];
};

export type CreateSeriesPayload = {
  title: string;
  description?: string;
  genre?: string;
  coverPic?: File | string | null;
};

export type UpdateSeriesPayload = {
  title?: string;
  description?: string;
  genre?: string;
  coverPic?: File | string | null;
};

export type CreateSeriesResponse = {
  message: string;
  series: SeriesItem;
};

export type GetSeriesResponse = {
  series: SeriesItem[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

export type SingleSeriesResponse = {
  series: SeriesItem;
};

// 1. Create a new series
export const createSeries = async (
  payload: CreateSeriesPayload
): Promise<CreateSeriesResponse> => {
  const formData = new FormData();
  formData.append("title", payload.title);

  if (payload.description) {
    formData.append("description", payload.description);
  }
  if (payload.genre) {
    formData.append("genre", payload.genre);
  }
  if (payload.coverPic) {
    if (payload.coverPic instanceof File) {
      formData.append("coverPic", payload.coverPic);
    } else if (typeof payload.coverPic === "string") {
      formData.append("coverPic", payload.coverPic);
    }
  }

  const response = await axiosInstance.post<CreateSeriesResponse>(
    "/api/series",
    formData
  );
  return response.data;
};

// 2. Get author's own series
export const getMySeries = async (): Promise<GetSeriesResponse> => {
  const response = await axiosInstance.get<GetSeriesResponse>("/api/series/my-series");
  return response.data;
};

// 3. Get all series (public)
export const getAllSeries = async (params?: {
  page?: number;
  limit?: number;
  search?: string;
  genre?: string;
}): Promise<GetSeriesResponse> => {
  const response = await axiosInstance.get<GetSeriesResponse>("/api/series", {
    params,
  });
  return response.data;
};

// 4. Get single series with stories
export const getSingleSeries = async (
  id: string | number
): Promise<SingleSeriesResponse> => {
  const response = await axiosInstance.get<SingleSeriesResponse>(`/api/series/${id}`);
  return response.data;
};

// 5. Update series
export const updateSeries = async (
  id: string | number,
  payload: UpdateSeriesPayload
): Promise<CreateSeriesResponse> => {
  const formData = new FormData();
  if (payload.title) formData.append("title", payload.title);
  if (payload.description) formData.append("description", payload.description);
  if (payload.genre) formData.append("genre", payload.genre);
  if (payload.coverPic) {
    if (payload.coverPic instanceof File) {
      formData.append("coverPic", payload.coverPic);
    } else if (typeof payload.coverPic === "string") {
      formData.append("coverPic", payload.coverPic);
    }
  }

  const response = await axiosInstance.put<CreateSeriesResponse>(
    `/api/series/${id}`,
    formData
  );
  return response.data;
};

// 6. Delete series
export const deleteSeries = async (
  id: string | number
): Promise<{ message: string }> => {
  const response = await axiosInstance.delete<{ message: string }>(
    `/api/series/${id}`
  );
  return response.data;
};

// 7. Add story to series
export const addStoryToSeries = async (
  seriesId: string | number,
  storyId: string | number,
  isDraft: boolean = false
): Promise<{ message: string; seriesId: number; storyId: number; isDraft?: boolean }> => {
  const response = await axiosInstance.post(
    `/api/series/${seriesId}/stories`,
    { storyId, isDraft }
  );
  return response.data;
};

// 8. Remove story from series
export const removeStoryFromSeries = async (
  seriesId: string | number,
  storyId: string | number
): Promise<{ message: string }> => {
  const response = await axiosInstance.delete(
    `/api/series/${seriesId}/stories/${storyId}`
  );
  return response.data;
};

export const seriesService = {
  createSeries,
  getMySeries,
  getAllSeries,
  getSingleSeries,
  updateSeries,
  deleteSeries,
  addStoryToSeries,
  removeStoryFromSeries,
};
