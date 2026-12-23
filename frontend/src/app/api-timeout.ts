import { HttpErrorResponse } from '@angular/common/http';

export const readTimeoutMessage = 'The server took too long to respond. Please try again.';

export function isRequestTimeout(error: unknown): boolean {
  return error instanceof HttpErrorResponse &&
    error.status === 0 &&
    error.error instanceof DOMException &&
    error.error.name === 'TimeoutError';
}
