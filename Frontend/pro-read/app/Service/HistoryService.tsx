import { API_ENDPOINTS } from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export type HistoryTimelineItem = {
  id: number;
  activityId: number;
  date: string;
  title: string;
  author: string;
  description: string;
  progress: number;
  pages: number;
  totalPages: number;
  duration: string;
  isCompleted: boolean;
  cover: string;
  genre: string;
  lastReadAt: string;
};

export type HistoryVelocityBar = {
  day: string;
  pages: number;
  active: boolean;
  ratio: number;
};

export type HistoryResponse = {
  history: HistoryTimelineItem[];
  velocity: {
    pagesThisWeek: number;
    peakDay: string;
    bars: HistoryVelocityBar[];
  };
  achievement: {
    completedStories: number;
    totalStoriesRead: number;
    totalPagesRead: number;
  };
};

export const getReadingHistory = async (): Promise<HistoryResponse> => {
  const response = await axiosInstance.get<HistoryResponse>(
    API_ENDPOINTS.history.base
  );
  return response.data;
};

export const historyService = {
  getReadingHistory,
};
