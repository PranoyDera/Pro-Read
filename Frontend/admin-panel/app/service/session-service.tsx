import axiosInstance from "./config";

export interface AdminSessionItem {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  device_info: string | null;
  ip_address: string | null;
  is_active: boolean;
  logged_in_at: string;
  logged_out_at: string | null;
  last_active_at: string;
}

export const getAllSessions = async (): Promise<{ sessions: AdminSessionItem[] }> => {
  const response = await axiosInstance.get<{ sessions: AdminSessionItem[] }>(
    "/api/sessions"
  );
  return response.data;
};

export const logoutUserSession = async (
  sessionId: number
): Promise<{ message: string; session: AdminSessionItem }> => {
  const response = await axiosInstance.post<{
    message: string;
    session: AdminSessionItem;
  }>(`/api/sessions/${sessionId}/logout`);
  return response.data;
};
