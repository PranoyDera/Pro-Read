import { API_ENDPOINTS } from "@/app/consts/common";
import axiosInstance from "./config";
import { AdminSeriesDetail } from "./series-service";

export interface CuratedCollectionResponse {
  message?: string;
  count: number;
  series: AdminSeriesDetail[];
  seriesIds?: number[];
}

export interface SetCuratedCollectionPayload {
  seriesIds: number[];
}

/**
 * Fetch the current curated collection with full series and stories details
 */
export const getCuratedCollection = async (): Promise<CuratedCollectionResponse> => {
  const response = await axiosInstance.get<CuratedCollectionResponse>(
    API_ENDPOINTS.curatedCollection.base
  );
  return response.data;
};

/**
 * Update the curated collection with an array of series IDs (Admin only)
 */
export const setCuratedCollection = async (
  seriesIds: number[]
): Promise<CuratedCollectionResponse> => {
  const response = await axiosInstance.post<CuratedCollectionResponse>(
    API_ENDPOINTS.curatedCollection.base,
    { seriesIds }
  );
  return response.data;
};

export const curatedCollectionService = {
  getCuratedCollection,
  setCuratedCollection,
};

export default curatedCollectionService;
