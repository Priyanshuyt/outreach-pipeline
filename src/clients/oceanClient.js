import { config, required } from '../config.js';
import { postJson } from '../utils/http.js';

export async function findSimilarCompanies(seedDomain) {
  const url = required(config.ocean.url, 'OCEAN_URL');
  const apiKey = required(config.ocean.apiKey, 'OCEAN_API_KEY');

  const response = await postJson(
    url,
    {
      companiesFilters: {
        lookalikeDomains: [seedDomain]
      },
      size: config.limits.companies
    },
    {
      'X-Api-Token': apiKey
    }
  );

  const rows =
    response.data?.companies ||
    response.data?.results ||
    response.data?.data ||
    response.data?.hits ||
    [];

  return rows
    .map((company) => {
      const item = company.company || company;

      return {
        name: item.name || item.company_name || item.domain,
        domain: item.domain || item.website || item.company_domain
      };
    })
    .filter((company) => company.domain)
    .slice(0, config.limits.companies);
}