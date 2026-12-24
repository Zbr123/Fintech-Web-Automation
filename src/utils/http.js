const RETRYABLE_CODES = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EPIPE',
  'EAI_AGAIN',
  'UND_ERR_SOCKET',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
]);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export function isRetryableNetworkError(error) {
  const code = error?.cause?.code || error?.code;
  return RETRYABLE_CODES.has(code);
}

export async function fetchWithRetry(url, options = {}, { attempts = 3, backoffMs = 300 } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetch(url, options);
    } catch (error) {
      lastError = error;
      if (attempt === attempts || !isRetryableNetworkError(error)) throw error;
      await sleep(backoffMs * attempt);
    }
  }
  throw lastError;
}
