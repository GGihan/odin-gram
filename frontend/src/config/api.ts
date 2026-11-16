import { mergeViewerContext } from '@/hooks/useViewerContext';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

/** Structure produced by handleValidation middleware: { field, message } */
export interface BackendValidationError {
  field: string;
  message: string;
}

/** Standard error payload returned by backend endpoints */
export interface ApiErrorPayload {
  success?: boolean;
  message?: string;
  errors?: BackendValidationError[];
  [key: string]: unknown;
}

export class ApiError extends Error {
  public override readonly name = 'ApiError';
  public readonly status: number;
  public readonly errors: BackendValidationError[];
  public readonly data: ApiErrorPayload;

  constructor(
    message: string | undefined,
    status: number,
    data: ApiErrorPayload = {},
  ) {
    super(message || `Request failed with status ${status}`);
    this.status = status;
    this.data = data;
    this.errors = data.errors ?? [];
  }

  /**
   * Flattens the backend errors array into a clean key-value dictionary.
   * Handles nested dot-paths naturally (e.g., { "username": "Too short", "profile.bio": "Required" })
   */
  public unwrapFieldErrors(): Record<string, string> {
    const errorMap: Record<string, string> = {};

    for (const err of this.errors) {
      if (err.field && err.message) {
        errorMap[err.field] = err.message;
      }
    }

    return errorMap;
  }
}

export interface ApiClientOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string> | Headers;
}

/**
 * Universal type-safe fetch client for SWR and mutations.
 * Usage:
 *   const user = await apiClient<UserProfile>('/users/me');
 */
export async function apiClient<TResponse = unknown>(
  endpoint: string,
  options: ApiClientOptions = {},
): Promise<TResponse> {
  const { headers: rawHeaders, ...fetchOptions } = options;

  const headers = new Headers(rawHeaders);

  // Set Content-Type to JSON by default unless payload is FormData
  if (
    !headers.has('Content-Type') &&
    !(fetchOptions.body instanceof FormData)
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const sanitizedEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`;
  // Construct the absolute path dynamically
  const url = `${BASE_URL}/api${sanitizedEndpoint}`;

  const response = await fetch(url, {
    method: 'GET',
    ...fetchOptions,
    headers,
    credentials: 'include', // Attach & store session cookies
  });

  if (!response.ok) {
    const errorData = (await response
      .json()
      .catch(() => ({}))) as ApiErrorPayload;
    throw new ApiError(errorData.message, response.status, errorData);
  }

  // Handle 204 No Content responses cleanly without JSON parsing syntax errors
  if (response.status === 204) {
    return undefined as TResponse;
  }

  const json = await response.json();

  // Add context to viewer context when receiving context via requests
  if (json?.context) {
    mergeViewerContext(json.context);
  }

  return json as TResponse;
}
