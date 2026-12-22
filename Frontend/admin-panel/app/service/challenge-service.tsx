import axiosInstance from "./config";

export interface AdminChallenge {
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
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface ChallengePayload {
  title: string;
  category: string;
  description?: string | null;
  progressTotal?: number | null;
  progressUnit?: string | null;
  rewardPoints?: number;
  rewardBadge?: string | null;
  endsAt?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
}

export interface GetChallengesResponse {
  featuredChallenge: AdminChallenge | null;
  quests: AdminChallenge[];
  challenges: AdminChallenge[];
}

export const getAllChallenges = async (
  includeInactive: boolean = true
): Promise<GetChallengesResponse> => {
  const response = await axiosInstance.get<GetChallengesResponse>(
    `/api/challenges?includeInactive=${includeInactive}`
  );
  return response.data;
};

export const createChallenge = async (
  payload: ChallengePayload
): Promise<{ message: string; challenge: AdminChallenge }> => {
  const response = await axiosInstance.post<{
    message: string;
    challenge: AdminChallenge;
  }>("/api/challenges", payload);
  return response.data;
};

export const updateChallenge = async (
  id: number,
  payload: Partial<ChallengePayload>
): Promise<{ message: string; challenge: AdminChallenge }> => {
  const response = await axiosInstance.put<{
    message: string;
    challenge: AdminChallenge;
  }>(`/api/challenges/${id}`, payload);
  return response.data;
};

export const deleteChallenge = async (
  id: number
): Promise<{ message: string; challenge: AdminChallenge }> => {
  const response = await axiosInstance.delete<{
    message: string;
    challenge: AdminChallenge;
  }>(`/api/challenges/${id}`);
  return response.data;
};
