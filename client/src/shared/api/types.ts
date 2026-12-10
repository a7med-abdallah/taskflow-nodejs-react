// Same shapes as the server responses (see server/src/utils/response.js & errorHandler.js)

export interface ApiResponse<T> {
  status: 'success';
  data: T;
}

export interface ApiFieldError {
  path: string; // e.g. "body.email"
  message: string; // already translated by the server
}

export interface ApiErrorBody {
  status: 'fail' | 'error';
  code: string; // e.g. "AUTH_INVALID_CREDENTIALS"
  message: string; // already translated by the server
  details?: ApiFieldError[];
}
