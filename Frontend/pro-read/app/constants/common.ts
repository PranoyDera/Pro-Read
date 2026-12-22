export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const AUTH_TOKEN_KEY = "authToken";
export const AUTH_TOKEN_EVENT = "auth-token-changed";
export const SIDEBAR_TOGGLE_EVENT = "sidebar-toggle";
export const PUBLIC_ROUTES = new Set(["/"]);
export const USER_ALLOWED_ROUTES = new Set([
  "/home",
  "/createStory",
  "/createNew",
  "/updateDraft/[id]",
  "/readStory/[id]"
]);

export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    signup: "/api/auth/signup",
    google: "/api/auth/google",
    logout: "/api/auth/logout",
    me: "/api/auth/me",
    sessions: "/api/auth/sessions",
    revokeSession: (id: number | string) => `/api/auth/sessions/${id}/revoke`,
    becomeAuthor: "/api/auth/become-author",
  },
  user: {
    profile: "/api/user/profile",
    update: "/api/user/update",
    uploadCover: "/api/user/upload-cover",
    authors: "/api/user/authors",
    becomeAuthor: "/api/user/become-author",
  },
  stories: {
    base: "/api/stories",
    drafts: "/api/stories/drafts",
    draftUpdate: (id: string | number) => `/api/stories/drafts/${id}`,
    draftSingle: (authorId: string | number, id: string | number) => `/api/stories/drafts/${authorId}/${id}`,
    myPublished: "/api/stories/my-published",
    single: (id: string | number) => `/api/stories/${id}`,
    like: (id: string | number) => `/api/stories/${id}/like`,
    comments: (id: string | number) => `/api/stories/${id}/comments`,
    report: (id: string | number) => `/api/stories/${id}/report`,
    block: (id: string | number) => `/api/stories/${id}/block`,
    featured: "/api/stories/featured",
    newest: "/api/stories/newest",
    top: "/api/stories/top",
    topConfig: "/api/stories/top/config",
  },
  series: {
    base: "/api/series",
    mySeries: "/api/series/my-series",
    single: (id: string | number) => `/api/series/${id}`,
    addStory: (seriesId: string | number) => `/api/series/${seriesId}/stories`,
    removeStory: (seriesId: string | number, storyId: string | number) => `/api/series/${seriesId}/stories/${storyId}`,
  },
  curatedCollection: {
    base: "/api/curated-collection",
  },
  staffPicks: {
    base: "/api/staff-picks",
  },
  activity: {
    base: "/api/activity",
  },
  history: {
    base: "/api/history",
  },
  library: {
    base: "/api/library",
  },
  genres: {
    base: "/api/genres",
    top: "/api/genres/top",
  },
  challenges: {
    base: "/api/challenges",
    single: (id: string | number) => `/api/challenges/${id}`,
    join: (id: string | number) => `/api/challenges/${id}/join`,
    leave: (id: string | number) => `/api/challenges/${id}/leave`,
    progress: (id: string | number) => `/api/challenges/${id}/progress`,
  },
} as const;
