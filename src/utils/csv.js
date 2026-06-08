import { createObjectCsvWriter } from 'csv-writer';

export async function saveLeads(leads) {
  const writer = createObjectCsvWriter({
    path: 'output/leads.csv',
    header: [
      { id: 'name', title: 'Name' },
      { id: 'title', title: 'Title' },
      { id: 'companyName', title: 'Company' },
      { id: 'companyDomain', title: 'Domain' },
      { id: 'linkedinUrl', title: 'LinkedIn' },
      { id: 'email', title: 'Email' },
      { id: 'emailStatus', title: 'Email Status' }
    ]
  });

  await writer.writeRecords(leads);
}