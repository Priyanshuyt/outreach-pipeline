import { config, required } from '../config.js';
import { postJson } from '../utils/http.js';

export async function findDecisionMakers(company) {
  const url = required(config.prospeo.url, 'PROSPEO_URL');
  const apiKey = required(config.prospeo.apiKey, 'PROSPEO_API_KEY');

  const response = await postJson(
    url,
    {
      page: 1,
      filters: {
        company: {
          websites: {
            include: [company.domain]
          }
        },
        person_seniority: {
          include: [
            'Founder/Owner',
            'C-Suite',
            'Vice President',
            'Head',
            'Director'
          ]
        }
      }
    },
    {
      'X-KEY': apiKey
    }
  );

  const rows = response.data?.results || [];

  return rows
    .map((row) => {
      const person = row.person || {};

      return {
        name: person.full_name || person.name,
        title: person.job_title || person.title,
        companyName: company.name,
        companyDomain: company.domain,
        linkedinUrl: person.linkedin_url || person.linkedinUrl || person.linkedin
      };
    })
    .filter((person) => person.name && person.linkedinUrl)
    .slice(0, config.limits.contactsPerCompany);
}