import axiosInstance from "@/app/api/api";
import { API_ENDPOINTS } from "@/app/Constants/Common";

export type ApiChallenge = {
  id: number;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  progress_total: number | null;
  progress_unit: string | null;
  reward_points: number;
  reward_badge: string | null;
  ends_at: string | null;
  is_featured: boolean;
  is_active: boolean;
  joined_count: number;
  is_joined?: boolean;
  progress_current?: number;
  is_completed?: boolean;
  joined_at?: string | null;
  completed_at?: string | null;
};

export type GetChallengesResponse = {
  featuredChallenge: ApiChallenge | null;
  quests: ApiChallenge[];
  challenges: ApiChallenge[];
};

export type ChallengeParticipationResponse = {
  message: string;
  participation: {
    id: number;
    user_id: number;
    challenge_id: number;
    progress_current: number;
    is_completed: boolean;
    joined_at: string;
    completed_at: string | null;
    updated_at: string;
  };
};

export const challengesService = {
  getChallenges: async (params?: {
    category?: string;
    includeInactive?: boolean;
  }): Promise<GetChallengesResponse> => {
    const response = await axiosInstance.get<GetChallengesResponse>(
      API_ENDPOINTS.challenges.base,
      { params }
    );
    return response.data;
  },

  getChallengeById: async (
    id: string | number
  ): Promise<{ challenge: ApiChallenge }> => {
    const response = await axiosInstance.get<{ challenge: ApiChallenge }>(
      API_ENDPOINTS.challenges.single(id)
    );
    return response.data;
  },

  joinChallenge: async (
    id: string | number
  ): Promise<ChallengeParticipationResponse> => {
    const response = await axiosInstance.post<ChallengeParticipationResponse>(
      API_ENDPOINTS.challenges.join(id)
    );
    return response.data;
  },

  leaveChallenge: async (
    id: string | number
  ): Promise<ChallengeParticipationResponse> => {
    const response = await axiosInstance.delete<ChallengeParticipationResponse>(
      API_ENDPOINTS.challenges.leave(id)
    );
    return response.data;
  },

  updateChallengeProgress: async (
    id: string | number,
    increment: number = 1
  ): Promise<ChallengeParticipationResponse> => {
    const response = await axiosInstance.patch<ChallengeParticipationResponse>(
      API_ENDPOINTS.challenges.progress(id),
      { increment }
    );
    return response.data;
  },
};
