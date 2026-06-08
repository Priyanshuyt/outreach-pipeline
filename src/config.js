import 'dotenv/config';

export const config = {
  ocean: {
    apiKey: process.env.OCEAN_API_KEY,
    url: process.env.OCEAN_URL
  },

  prospeo: {
    apiKey: process.env.PROSPEO_API_KEY,
    url: process.env.PROSPEO_URL
  },

  eazyreach: {
    clientId: process.env.EAZYREACH_CLIENT_ID,
    clientSecret: process.env.EAZYREACH_CLIENT_SECRET,
    tokenUrl: process.env.EAZYREACH_TOKEN_URL,
    url: process.env.EAZYREACH_URL
  },

  brevo: {
    apiKey: process.env.BREVO_API_KEY,
    url: process.env.BREVO_URL || 'https://api.brevo.com/v3/smtp/email',
    senderEmail: process.env.BREVO_SENDER_EMAIL,
    senderName: process.env.BREVO_SENDER_NAME || 'Priyanshu'
  },

  limits: {
    companies: Number(process.env.MAX_COMPANIES || 10),
    contactsPerCompany: Number(process.env.MAX_CONTACTS_PER_COMPANY || 3),
    emails: Number(process.env.MAX_EMAILS || 5)
  }
};

export function required(value, name) {
  if (!value) {
    throw new Error(`${name} is missing in .env`);
  }

  return value;
}