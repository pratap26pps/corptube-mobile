/** Ported from Corptube-platform/src/config/index.js */

export const ACCOUNT_TYPES = {
  BUSINESSMAN: "BusinessMan",
  ENTREPRENEUR: "Entrepreneur",
  INVESTOR: "Investor",
  USER: "User",
} as const;

export type AccountType = (typeof ACCOUNT_TYPES)[keyof typeof ACCOUNT_TYPES];

export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  FEED_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const FEED_BLOCK_SIZE = 8;

export const NEWS_CATEGORIES = ["international", "national", "stock"] as const;

export const STORAGE_KEYS = {
  AUTH_TOKEN: "corptube_auth_token",
  PENDING_SIGNUP: "corptube_pending_signup",
  USER_CACHE: "corptube_user_cache",
} as const;

export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    signup: "/api/auth/signup",
    logout: "/api/auth/logout",
    me: "/api/auth/me",
    profile: "/api/auth/profile",
    allUsers: "/api/auth/allusers",
    userById: (id: string) => `/api/auth/${id}`,
    resetToken: "/api/auth/resetpasstoken",
    resetPassword: "/api/auth/resetpassword",
    updateProfile: "/api/auth/updateprofile",
    updatePassword: "/api/auth/updatepassword",
    deleteAccount: "/api/auth/delete-account",
    googleAuth: "/api/auth/googleauthcreation",
    googleMobile: "/api/auth/google/mobile",
  },
  feed: {
    posts: "/api/uploads/getpost",
    videos: "/api/uploads/getvideo",
    events: "/api/uploads/getuppladpost",
    postDetail: (id: string) => `/api/uploads/posts/${id}`,
    like: (id: string) => `/api/uploads/posts/${id}/like`,
    save: (id: string) => `/api/uploads/posts/${id}/save`,
    view: (id: string) => `/api/uploads/posts/${id}/view`,
    comment: (id: string) => `/api/uploads/posts/${id}/comment`,
    uploadVideo: "/api/uploads/video",
    uploadPost: "/api/uploads/post",
    uploadEvent: "/api/uploads/uploadpost",
    listingPayment: "/api/uploads/listing-payment",
  },
  skills: {
    list: "/api/skills",
    detail: (id: string) => `/api/skills/${id}`,
    reviews: (id: string) => `/api/skills/${id}/reviews`,
  },
  projects: {
    list: "/api/projects",
    detail: (id: string) => `/api/projects/${id}`,
  },
  events: {
    list: "/api/events",
    tickets: "/api/events/tickets",
    checkin: "/api/events/checkin",
    organizer: "/api/events/organizer",
  },
  lms: {
    courses: "/api/lms/courses",
    enrollments: "/api/lms/enrollments",
    dashboard: "/api/lms/dashboard",
    certificates: "/api/lms/certificates",
    tutor: "/api/lms/tutor",
    lessonVideo: (lessonId: string) => `/api/lms/lessons/${lessonId}/video`,
  },
  learning: {
    programs: "/api/learning/programs",
    studio: "/api/learning/studio",
    liveClasses: "/api/learning/live-classes",
    doubts: "/api/learning/doubts",
    assignments: "/api/learning/assignments",
    discussions: "/api/learning/discussions",
    gamification: "/api/learning/gamification",
    quizzes: "/api/learning/quizzes",
    ai: "/api/learning/ai",
    practice: "/api/learning/practice",
    certificates: "/api/learning/certificates",
    instructor: "/api/learning/instructor",
  },
  chat: {
    send: "/api/messages/send",
    history: (partnerId: string) => `/api/messages/${partnerId}`,
    clear: (partnerId: string) => `/api/messages/${partnerId}`,
    conversations: (userId: string) => `/api/conversations/${userId}`,
    createGroup: "/api/conversations/group",
    group: (conversationId: string) => `/api/conversations/group/${conversationId}`,
    groupMembers: (conversationId: string) =>
      `/api/conversations/group/${conversationId}/members`,
    groupMessages: (conversationId: string) =>
      `/api/conversations/group/${conversationId}/messages`,
    leaveGroup: (conversationId: string) =>
      `/api/conversations/group/${conversationId}/leave`,
  },
  notifications: {
    list: "/api/notifications",
    saveToken: "/api/saveToken",
  },
  monetization: {
    status: "/api/monetization/status",
    earnings: "/api/monetization/earnings",
    bank: "/api/monetization/bank",
    withdrawals: "/api/monetization/withdrawals",
    corpCoins: "/api/corp-coins",
  },
  platform: {
    settings: "/api/platform/settings",
  },
  payments: {
    order: "/api/payments/order",
    confirm: "/api/payments/confirm",
    get: "/api/payments/get",
  },
  news: (category: string) => `/api/news?category=${category}`,
  search: "/api/search",
  support: "/api/support",
  activity: "/api/activity",
  interactions: {
    saved: "/api/interactions/saved",
  },
  media: {
    upload: "/api/media/upload",
  },
} as const;
