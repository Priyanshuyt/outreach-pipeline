import { config, required } from '../config.js';
import { postJson } from '../utils/http.js';

export async function sendOutreachEmail({ lead, subject, html, text }) {
  const url = required(config.brevo.url, 'BREVO_URL');
  const apiKey = required(config.brevo.apiKey, 'BREVO_API_KEY');
  const senderEmail = required(config.brevo.senderEmail, 'BREVO_SENDER_EMAIL');

  const response = await postJson(
    url,
    {
      sender: {
        name: config.brevo.senderName,
        email: senderEmail
      },
      to: [
        {
          name: lead.name,
          email: lead.email
        }
      ],
      subject,
      htmlContent: html,
      textContent: text
    },
    {
      'api-key': apiKey
    }
  );

  return response.data;
}