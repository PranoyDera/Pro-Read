import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";
import { SeriesItem } from "./SeriesService";

export interface CuratedSeriesItem extends SeriesItem {
  display_order?: number;
  author_email?: string;
  author_name?: string;
  author_profile_pic?: string | null;
  stories_count?: number;
  stories?: any[];
}

export interface CuratedCollectionResponse {
  message?: string;
  count: number;
  series: CuratedSeriesItem[];
  seriesIds?: number[];
}

/**
 * Fetch the curated collection of series with full details
 */
export const getCuratedCollection = async (): Promise<CuratedCollectionResponse> => {
  const response = await axiosInstance.get<CuratedCollectionResponse>(
    API_ENDPOINTS.curatedCollection.base
  );
  return response.data;
};

export const curatedCollectionService = {
  getCuratedCollection,
};

export default curatedCollectionService;
