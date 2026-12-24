import { env } from '../config/env.js';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function waitForApplicationReady({ timeoutMs = 60_000, intervalMs = 1_000 } = {}) {
  const startedAt = Date.now();
  let lastError = 'no attempt executed';

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(`${env.baseUrl}/`, { redirect: 'follow' });
      if (response.ok) return;
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error?.cause?.code || error.message;
    }
    await sleep(intervalMs);
  }

  throw new Error(`Application at ${env.baseUrl} did not become ready within ${timeoutMs}ms (${lastError})`);
}
