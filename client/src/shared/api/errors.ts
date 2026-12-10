import axios from 'axios';
import type { ApiErrorBody } from './types';

// Returns the server error body ({ code, message, details }) or null
export function getApiError(error: unknown): ApiErrorBody | null {
  if (axios.isAxiosError<ApiErrorBody>(error) && error.response?.data?.code) {
    return error.response.data;
  }
  return null;
}

// Server details -> { email: 'Invalid email', password: '...' }
// "body.email" becomes "email"
export function getFieldErrors(error: unknown): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const detail of getApiError(error)?.details ?? []) {
    const field = detail.path.split('.').pop();
    if (field) fieldErrors[field] = detail.message;
  }
  return fieldErrors;
}
