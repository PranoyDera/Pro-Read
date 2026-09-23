import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export interface StaffPickStoryItem {
  staff_pick_id: number;
  story_id: number;
  display_order: number;
  badge?: string;
  summary?: string;
  editor?: string;
  picked_at?: string;
  title: string;
  story_description?: string;
  cover_image_src?: string | null;
  cover_pic?: string | null;
  genre?: string;
  read_time?: string;
  author_id?: number;
  author_name?: string;
  author_avatar?: string | null;
}

export interface StaffPicksResponse {
  message?: string;
  config: {
    limit: number;
    updated_at?: string;
  };
  count: number;
  staffPicks: StaffPickStoryItem[];
}

/**
 * Fetch staff picks stories from backend
 * @param limit Optional limit override
 */
export const getStaffPicks = async (
  limit?: number
): Promise<StaffPicksResponse> => {
  const response = await axiosInstance.get<StaffPicksResponse>(
    API_ENDPOINTS.staffPicks.base,
    {
      params: limit ? { limit } : {},
    }
  );
  return response.data;
};

export const staffPicksService = {
  getStaffPicks,
};

export default staffPicksService;
