import axios from 'axios';

export async function postJson(url, body, headers = {}) {
  return requestWithRetry(() =>
    axios.post(url, body, {
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        ...headers
      },
      timeout: 30000
    })
  );
}

async function requestWithRetry(request, maxAttempts = 3) {
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await request();
    } catch (error) {
      lastError = error;

      const status = error.response?.status;

      // Do not retry rate limits. Stop immediately and let the pipeline handle it.
      if (status === 429) {
        throw formatError(error);
      }

      const retryable = !status || status >= 500;

      if (!retryable || attempt === maxAttempts) {
        throw formatError(error);
      }

      await wait(attempt * 1200);
    }
  }

  throw lastError;
}

function formatError(error) {
  const status = error.response?.status;
  const data = error.response?.data;

  if (status) {
    return new Error(`HTTP ${status}: ${JSON.stringify(data)}`);
  }

  return new Error(error.message);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}