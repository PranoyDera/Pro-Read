import {
  API_ENDPOINTS,
  AUTH_TOKEN_EVENT,
  AUTH_TOKEN_KEY,
} from "@/app/Constants/Common";
import axiosInstance from "@/app/api/api";

export type LoginPayload = {
  email: string;
  password: string;
};

export type SignupPayload = {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  gender: string;
  profilePic?: string;
};

export type BecomeAuthorPayload = {
  birthDate: string;
  bio?: string;
  reason?: string;
};

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  gender: string;
  profile_pic: string | null;
  cover_pic?: string | null;
  role: "reader" | "author";
  is_verified: boolean;
  bio?: string | null;
  reason?: string | null;
  birth_date?: string | null;
  created_at: string;
  updated_at: string;
};

export type AuthResponse = {
  message?: string;
  token?: string;
  user?: AuthUser;
};

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>(
    API_ENDPOINTS.auth.login,
    payload
  );
  return response.data;
};

export const signup = async (payload: SignupPayload): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>(
    API_ENDPOINTS.auth.signup,
    payload
  );
  return response.data;
};

export const me = async (): Promise<{ user: AuthUser }> => {
  const response = await axiosInstance.get<{ user: AuthUser }>(
    API_ENDPOINTS.auth.me
  );
  return response.data;
};

export const logout = async (): Promise<{ message: string }> => {
  try {
    const response = await axiosInstance.post<{ message: string }>(
      API_ENDPOINTS.auth.logout
    );
    return response.data;
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_TOKEN_EVENT));
    }
  }
};

export type UserSession = {
  id: number;
  user_id: number;
  device_info: string | null;
  ip_address: string | null;
  is_active: boolean;
  logged_in_at: string;
  logged_out_at: string | null;
  last_active_at: string;
};

export const getSessions = async (): Promise<{ sessions: UserSession[] }> => {
  const response = await axiosInstance.get<{ sessions: UserSession[] }>(
    API_ENDPOINTS.auth.sessions
  );
  return response.data;
};

export const revokeSession = async (
  sessionId: number | string
): Promise<{ message: string; session: UserSession }> => {
  const response = await axiosInstance.post<{
    message: string;
    session: UserSession;
  }>(API_ENDPOINTS.auth.revokeSession(sessionId));
  return response.data;
};

export const googleLogin = async (payload: {
  idToken?: string;
  accessToken?: string;
}): Promise<AuthResponse> => {
  const response = await axiosInstance.post<AuthResponse>(
    API_ENDPOINTS.auth.google,
    payload
  );
  return response.data;
};

export const authService = {
  login,
  signup,
  googleLogin,
  me,
  logout,
  getSessions,
  revokeSession,
};
