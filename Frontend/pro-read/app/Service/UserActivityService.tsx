import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export type UserActivityPayload = {
  storyId: number;
  progressPercentage?: number;
  pagesRead?: number;
  totalPages?: number;
  readingTimeSeconds?: number;
  isCompleted?: boolean;
};

export type UserActivityItem = {
  id: number;
  user_id: number;
  story_id: number;
  progress_percentage: number;
  pages_read: number;
  total_pages: number;
  reading_time_seconds: number;
  is_completed: boolean;
  last_read_at: string;
  created_at: string;
  updated_at: string;
  story_title?: string;
  story_cover?: string | null;
  story_genre?: string | null;
};

export type UserActivityStats = {
  total_stories_read: number;
  completed_stories: number;
  total_pages_read: number;
  total_reading_time_seconds: number;
};

export const recordUserActivity = async (
  payload: UserActivityPayload
): Promise<{ message: string; activity: UserActivityItem }> => {
  const response = await axiosInstance.post<{
    message: string;
    activity: UserActivityItem;
  }>(API_ENDPOINTS.activity.base, payload);
  return response.data;
};

export const getMyActivity = async (): Promise<{
  activities: UserActivityItem[];
  stats: UserActivityStats;
}> => {
  const response = await axiosInstance.get<{
    activities: UserActivityItem[];
    stats: UserActivityStats;
  }>(API_ENDPOINTS.activity.base);
  return response.data;
};

export const userActivityService = {
  recordUserActivity,
  getMyActivity,
};
