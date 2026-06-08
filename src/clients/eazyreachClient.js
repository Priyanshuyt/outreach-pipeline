import { config, required } from '../config.js';
import { postJson } from '../utils/http.js';

let cachedAuthToken = null;

export async function resolveWorkEmail(contact) {
  const url = required(config.eazyreach.url, 'EAZYREACH_URL');
  const authToken = await getAuthToken();

  const response = await postJson(
    url,
    {
      linkedinUrl: contact.linkedinUrl
    },
    {
      Authorization: `Bearer ${authToken}`
    }
  );

  const emailRecord = pickBestEmail(response.data);

  return {
    ...contact,
    email: emailRecord?.email || null,
    emailStatus: emailRecord?.verification || response.data?.status || 'unknown'
  };
}

async function getAuthToken() {
  if (cachedAuthToken) {
    return cachedAuthToken;
  }

  const tokenUrl = required(config.eazyreach.tokenUrl, 'EAZYREACH_TOKEN_URL');
  const clientId = required(config.eazyreach.clientId, 'EAZYREACH_CLIENT_ID');
  const clientSecret = required(config.eazyreach.clientSecret, 'EAZYREACH_CLIENT_SECRET');

  const response = await postJson(tokenUrl, {
    clientId,
    clientSecret
  });

  cachedAuthToken = response.data?.authToken || response.data?.auth_token;

  if (!cachedAuthToken) {
    throw new Error(`Eazyreach auth token not found: ${JSON.stringify(response.data)}`);
  }

  return cachedAuthToken;
}

function pickBestEmail(data) {
  const emails = data?.emails || data?.data?.emails || [];

  if (!Array.isArray(emails) || emails.length === 0) {
    return null;
  }

  return (
    emails.find((item) => String(item.verification).toLowerCase() === 'verified') ||
    emails[0]
  );
}