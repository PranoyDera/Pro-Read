import { API_ENDPOINTS } from "@/app/consts/common";
import axiosInstance from "./config";
import { PaginationMetadata } from "./story-service";

export interface AdminSeriesStory {
  id: number;
  author_id: number;
  title: string;
  description: string;
  cover_pic: string | null;
  genre: string;
  read_time: string;
  status: "published" | "draft";
  created_at: string;
  updated_at: string;
  likes_count: number;
  comments_count: number;
  reads_count: number;
}

export interface AdminSeries {
  id: number;
  author_id: number;
  title: string;
  description: string | null;
  cover_pic: string | null;
  genre: string;
  is_deleted?: boolean;
  created_at: string;
  updated_at: string;
  author_name?: string;
  author_email?: string;
  author_profile_pic?: string | null;
  stories_count: number;
}

export interface AdminSeriesDetail extends AdminSeries {
  stories: AdminSeriesStory[];
}

export interface GetSeriesResponse {
  series: AdminSeries[];
  message?: string;
  pagination?: PaginationMetadata;
  page?: number;
  limit?: number;
}

export interface GetSingleSeriesResponse {
  series: AdminSeriesDetail;
  message?: string;
}

export interface DeleteSeriesResponse {
  message: string;
}

export interface GetSeriesParams {
  page?: number;
  limit?: number;
  search?: string;
  genre?: string;
  authorId?: number;
}

/**
 * Fetch all series with optional pagination, search and genre filtering
 */
export const getAllSeries = async (
  params?: GetSeriesParams
): Promise<{ series: AdminSeries[]; pagination?: PaginationMetadata }> => {
  const response = await axiosInstance.get<GetSeriesResponse>(
    API_ENDPOINTS.series.base,
    { params }
  );

  return {
    series: response.data.series || [],
    pagination: response.data.pagination,
  };
};

/**
 * Fetch single series by ID with associated stories
 */
export const getSingleSeries = async (
  id: string | number
): Promise<AdminSeriesDetail> => {
  const response = await axiosInstance.get<GetSingleSeriesResponse>(
    API_ENDPOINTS.series.single(id)
  );
  return response.data.series;
};

/**
 * Delete a series by ID (Admin or author authorized)
 */
export const deleteSeries = async (
  id: string | number
): Promise<DeleteSeriesResponse> => {
  const response = await axiosInstance.delete<DeleteSeriesResponse>(
    API_ENDPOINTS.series.single(id)
  );
  return response.data;
};

export const seriesService = {
  getAllSeries,
  getSingleSeries,
  deleteSeries,
};

export default seriesService;
