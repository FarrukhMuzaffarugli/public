import axios from "axios";
import { getAccessToken } from "./storage";

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type ApiError = {
  status?: number;
  message: string;
  details?: unknown;
};

export const extractError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status,
      message: (error.response?.data as { message?: string })?.message ?? error.message,
      details: error.response?.data,
    };
  }

  return { message: (error as Error).message };
};
