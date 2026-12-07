export interface ApiResponse<T> {
  success: boolean;
  message: string;
  payload?: T;
}

/** Builds a success response with an optional payload. */
export function ok(message: string): ApiResponse<never>;
export function ok<T>(message: string, payload: T): ApiResponse<T>;
export function ok<T>(message: string, payload?: T): ApiResponse<T> {
  return payload === undefined
    ? { success: true, message }
    : { success: true, message, payload };
}

/** Builds a failure response. */
export function fail(message: string): ApiResponse<never> {
  return { success: false, message };
}
