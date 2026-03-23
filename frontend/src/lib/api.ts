import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Handle 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && typeof window !== "undefined") {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
        }
        return Promise.reject(error);
    }
);

export interface SignupData {
    fullName: string;
    email: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface AuthResponse {
    token: string;
    email: string;
    fullName: string;
    userId: number;
}

export interface TransactionResponse {
    id: number;
    merchantName: string;
    amount: number;
    transactionDate: string;
    upiRef: string | null;
    rawDescription: string | null;
    categoryName: string;
    categoryColor: string;
    categoryIcon: string;
}

export interface CategorySummary {
    categoryName: string;
    totalAmount: number;
    color: string;
    icon: string;
    percentage: number;
}

export interface MonthlySummary {
    month: string;
    totalAmount: number;
}

export interface DashboardData {
    totalSpending: number;
    totalTransactions: number;
    categorySummary: CategorySummary[];
    monthlySummary: MonthlySummary[];
    recentTransactions: TransactionResponse[];
}

export interface UploadResponse {
    sessionId: number;
    fileName: string;
    totalTransactions: number;
    status: string;
}

// Auth APIs
export const authApi = {
    signup: (data: SignupData) => api.post<AuthResponse>("/api/auth/signup", data),
    login: (data: LoginData) => api.post<AuthResponse>("/api/auth/login", data),
    me: () => api.get("/api/auth/me"),
};

// Transaction APIs
export const transactionApi = {
    upload: (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        return api.post<UploadResponse>("/api/transactions/upload", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },
    list: (page = 0, size = 20) =>
        api.get(`/api/transactions?page=${page}&size=${size}`),
    dashboard: () => api.get<DashboardData>("/api/transactions/dashboard"),
};

// Category APIs
export const categoryApi = {
    list: () => api.get("/api/categories"),
};

export default api;
