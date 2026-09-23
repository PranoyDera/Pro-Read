import { API_ENDPOINTS } from "@/app/consts/common";
import axiosInstance from "./config";

export interface StaffPickStory {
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

export interface StaffPicksConfig {
  limit: number;
  totalPicked?: number;
  updated_at?: string;
  stories?: StaffPickStory[];
}

export interface GetStaffPicksResponse {
  message?: string;
  config: {
    limit: number;
    updated_at?: string;
  };
  count: number;
  staffPicks: StaffPickStory[];
}

export interface SetStaffPicksPayload {
  limit?: number;
  storyIds?: number[];
  items?: Array<{
    story_id: number;
    badge?: string;
    summary?: string;
    editor?: string;
  }>;
}

export interface AddStaffPickPayload {
  story_id: number;
  badge?: string;
  summary?: string;
  editor?: string;
}

/**
 * GET Staff Picks configuration and stories
 */
export const getStaffPicksConfig = async (): Promise<{
  limit: number;
  stories: StaffPickStory[];
}> => {
  const response = await axiosInstance.get<{
    limit: number;
    totalPicked: number;
    stories: StaffPickStory[];
  }>(API_ENDPOINTS.staffPicks.config);

  return {
    limit: response.data.limit ?? 3,
    stories: response.data.stories ?? [],
  };
};

/**
 * GET Public Staff Picks
 */
export const getStaffPicks = async (
  limit?: number
): Promise<GetStaffPicksResponse> => {
  const response = await axiosInstance.get<GetStaffPicksResponse>(
    API_ENDPOINTS.staffPicks.base,
    { params: limit ? { limit } : {} }
  );
  return response.data;
};

/**
 * POST / UPDATE Staff Picks collection and limit
 */
export const updateStaffPicks = async (
  payload: SetStaffPicksPayload
): Promise<GetStaffPicksResponse> => {
  const response = await axiosInstance.post<GetStaffPicksResponse>(
    API_ENDPOINTS.staffPicks.base,
    payload
  );
  return response.data;
};

/**
 * POST: Add single story to staff picks
 */
export const addStaffPickStory = async (
  payload: AddStaffPickPayload
): Promise<{
  message: string;
  item: StaffPickStory;
  staffPicks: StaffPickStory[];
}> => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.staffPicks.story,
    payload
  );
  return response.data;
};

/**
 * DELETE: Remove a story from staff picks
 */
export const removeStaffPickStory = async (
  storyId: number | string
): Promise<{
  message: string;
  removed: any;
  staffPicks: StaffPickStory[];
}> => {
  const response = await axiosInstance.delete(
    API_ENDPOINTS.staffPicks.single(storyId)
  );
  return response.data;
};
