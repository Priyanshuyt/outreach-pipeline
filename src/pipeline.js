import inquirer from 'inquirer';

import { config } from './config.js';
import { buildEmail } from './emailTemplate.js';

import { findSimilarCompanies } from './clients/oceanClient.js';
import { findDecisionMakers } from './clients/prospeoClient.js';
import { resolveWorkEmail } from './clients/eazyreachClient.js';
import { sendOutreachEmail } from './clients/brevoClient.js';

import { cleanDomain, uniqueBy, isVerifiedEmail } from './utils/clean.js';
import { saveLeads } from './utils/csv.js';

export async function runPipeline(inputDomain) {
  const seedDomain = cleanDomain(inputDomain);

  console.log('\nOutreach Pipeline');
  console.log('=================');
  console.log(`Seed domain: ${seedDomain}\n`);

  console.log('1. Finding similar companies...');
  const companies = uniqueBy(await findSimilarCompanies(seedDomain), 'domain')
    .slice(0, config.limits.companies);

  console.log(`   ${companies.length} companies found.\n`);

  console.log('2. Finding decision-makers...');
  const contacts = [];

  for (const company of companies) {
    try {
      const people = await findDecisionMakers(company);
      contacts.push(...people);

      console.log(`   ${company.domain}: ${people.length} contact(s) found`);

      await wait(5000);
    } catch (error) {
      if (error.message.includes('429') || error.message.toLowerCase().includes('rate limit')) {
        console.log(`   Rate limit reached on Prospeo. Stopping this stage safely.`);
        break;
      }

      console.log(`   Skipped ${company.domain}: ${error.message}`);
    }
  }

  const uniqueContacts = uniqueBy(contacts, 'linkedinUrl');
  console.log(`\n   ${uniqueContacts.length} contacts found.\n`);

  console.log('3. Resolving verified emails...');
  const leads = [];

  for (const contact of uniqueContacts) {
    try {
      const lead = await resolveWorkEmail(contact);

      if (lead.email && isVerifiedEmail(lead.emailStatus)) {
        leads.push(lead);
        console.log(`   Verified: ${lead.email}`);
      }

      if (leads.length >= config.limits.emails) {
        break;
      }

      await wait(3000);
    } catch (error) {
      console.log(`   Skipped ${contact.name}: ${error.message}`);
    }
  }

  console.log(`\n   ${leads.length} verified emails found.\n`);

  if (leads.length === 0) {
    console.log('No verified leads found. Nothing to send.');
    return;
  }

  await saveLeads(leads);

  console.table(
    leads.map((lead) => ({
      name: lead.name,
      title: lead.title,
      company: lead.companyName,
      email: lead.email
    }))
  );

  console.log('Lead report saved: output/leads.csv\n');

  const answer = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'sendEmails',
      message: 'Send outreach emails to these leads?',
      default: false
    }
  ]);

  if (!answer.sendEmails) {
    console.log('Stopped before sending emails.');
    return;
  }

  console.log('\n4. Sending emails...');

  let sent = 0;

  for (const lead of leads) {
    try {
      const email = buildEmail(lead);

      await sendOutreachEmail({
        lead,
        subject: email.subject,
        html: email.html,
        text: email.text
      });

      sent++;
      console.log(`   Sent to ${lead.email}`);

      await wait(2000);
    } catch (error) {
      console.log(`   Failed for ${lead.email}: ${error.message}`);
    }
  }

  console.log(`\nDone. ${sent}/${leads.length} emails sent.`);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}