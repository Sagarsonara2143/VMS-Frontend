export const API_ERROR_MESSAGES: Record<number, string> = {
  0: 'Unable to connect. Check your connection and try again.',
  400: 'Check the highlighted fields and try again.',
  401: 'Your session could not be verified. Sign in again if prompted.',
  403: 'You do not have permission for this action.',
  404: 'This record is unavailable. Refresh the page.',
  408: 'The request timed out. Check the current result before retrying.',
  409: 'This change could not be saved. Review the details on the page.',
  429: 'Too many requests. Wait a moment before trying again.',
  500: 'Something went wrong. Check the current result before retrying.',
  502: 'The response could not be verified. Refresh to check the result.',
  503: 'The service is temporarily unavailable. Try again later.',
}
