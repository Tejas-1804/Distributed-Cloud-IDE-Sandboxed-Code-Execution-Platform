
import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
} from 'axios';

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error?: {
    code?: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export const API_BASE_URL = '/api';

const DEFAULT_TIMEOUT = 15_000;

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: DEFAULT_TIMEOUT,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export function isApiErrorResponse(
  value: unknown,
): value is ApiErrorResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const response = value as Partial<ApiErrorResponse>;

  return response.success === false && typeof response.message === 'string';
}

export function extractApiError(
  error: unknown,
  fallback = 'Request failed',
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const responseData = error.response?.data;

    if (responseData && isApiErrorResponse(responseData)) {
      if (responseData.message.trim()) {
        return responseData.message;
      }
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return 'Request timed out. Please try again.';
    }

    if (error.code === 'ERR_NETWORK' || !error.response) {
      return 'Cannot reach the backend server. Please ensure the application server is running.';
    }

    if (error.response) {
      switch (error.response.status) {
        case 400:
          return 'Invalid request. Please check your input.';

        case 401:
          return 'Your session has expired. Please sign in again.';

        case 403:
          return 'You do not have permission to perform this action.';

        case 404:
          return 'The requested resource was not found.';

        case 408:
          return 'The request timed out. Please try again.';

        case 409:
          return 'The request conflicts with the current state of the resource.';

        case 422:
          return 'The submitted data is invalid.';

        case 429:
          return 'Too many requests. Please wait a moment and try again.';

        case 500:
          return 'The server encountered an internal error.';

        case 502:
          return 'The backend server is unavailable. Please try again shortly.';

        case 503:
          return 'The backend service is temporarily unavailable.';

        case 504:
          return 'The backend server took too long to respond.';

        default:
          return `Request failed with status ${error.response.status}.`;
      }
    }

    return error.message || fallback;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  return fallback;
}

export function getApiErrorCode(error: unknown): string | undefined {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return undefined;
  }

  return error.response?.data?.error?.code;
}

export function getApiErrorDetails(error: unknown): unknown {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return undefined;
  }

  return error.response?.data?.error?.details;
}

export function isUnauthorizedError(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    error.response?.status === 401
  );
}

export function isNetworkError(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    (error.code === 'ERR_NETWORK' || !error.response)
  );
}

export function createApiRequestConfig(
  config?: AxiosRequestConfig,
): AxiosRequestConfig {
  return {
    ...config,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(config?.headers ?? {}),
    },
  };
}
