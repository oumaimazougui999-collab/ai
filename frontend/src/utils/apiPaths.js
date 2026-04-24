

export const BASE_URL="http://localhost:8000";
export const API_PATHS = {
    AUTH: {
        REGISTER: "/api/auth/register",
        LOGIN: "/api/auth/login",
        GET_PROFILE: "/api/auth/profile",
        UPDATE_PROFILE: "/api/auth/profile",
        CHANGE_PASSWORD: "/api/auth/change-password",
        SEND_RESET_OTP: "/api/auth/send-reset-otp",
        RESET_PASSWORD: "/api/auth/reset-password",
    },
    DOCUMENTS: {
        UPLOAD: "/api/documents/upload",
        GET_DOCUMENTS: "/api/documents",
        GET_DOCUMENTS_BY_ID: (id) => `/api/documents/${id}`,
        UPDATE_DOCUMENT: (id) => `/api/documents/${id}`,
        DELETE_DOCUMENT: (id) => `/api/documents/${id}`,
    },
    AI: {
        GENERATE_FLASHCARDS: "/api/ai/generate-flashcards",
        GENERATE_QUIZ: "/api/ai/generate-quiz",
        GENERATE_SUMMARY: "/api/ai/generate-summary",
        CHAT: "/api/ai/chat",
        EXPLAIN_CONCEPT: "/api/ai/explain-concept",
        GET_CHAT_HISTORY:(documentId) => `/api/ai/chat-history/${documentId}`,
    },
    FLASHCARDS: {
        GET_ALL_FLASHCARD_SETS: "/api/flashcards",
        GET_FLASHCARDS_FOR_DOC: (documentId) => `/api/flashcards/${documentId}`,
        REVIEW_FLASHCARD: (cardId) => `/api/flashcards/${cardId}/review`,
        TOGGLE_STAR: (cardId) => `/api/flashcards/${cardId}/star`,
        DELETE_FLASHCARD_SET: (id) => `/api/flashcards/${id}`,
    },
    QUIZZES: {
        GET_QUIZZES_FOR_DOC: (documentId) => `/api/quizzes/${documentId}`,
        GET_QUIZ_BY_ID: (id) => `/api/quizzes/quiz/${id}`,
        SUBMIT_QUIZ: (id) => `/api/quizzes/${id}/submit`,
        GET_QUIZ_RESULTS: (id) => `/api/quizzes/${id}/results`,
        DELETE_QUIZ: (id) => `/api/quizzes/${id}`,
    },
    PROGRESS: {
        GET_DASHBOARD: "/api/progress/dashboard",
    },
    ADMIN: {
        GET_OVERVIEW: "/api/admin/overview",
        GET_USERS: "/api/admin/users",
        GET_USER_DETAILS: (id) => `/api/admin/users/${id}/details`,
        CREATE_USER: "/api/admin/users",
        GET_DOCUMENTS: "/api/admin/documents",
        DELETE_DOCUMENT: (id) => `/api/admin/documents/${id}`,
        GET_FLASHCARDS: "/api/admin/flashcards",
        DELETE_FLASHCARD: (id) => `/api/admin/flashcards/${id}`,
        GET_QUIZZES: "/api/admin/quizzes",
        DELETE_QUIZ: (id) => `/api/admin/quizzes/${id}`,
        UPDATE_USER_ROLE: (id) => `/api/admin/users/${id}/role`,
        UPDATE_USER_STATUS: (id) => `/api/admin/users/${id}/status`,
        DELETE_USER: (id) => `/api/admin/users/${id}`,
    },
};
