export function buildEmail(lead) {
  const firstName = lead.name.split(' ')[0];

  const subject = `Quick idea for ${lead.companyName}`;

  const text = `Hi ${firstName},

I came across ${lead.companyName} and thought this might be relevant.

I have been working on an automated outreach pipeline that starts from one company domain, finds similar companies, identifies decision-makers, verifies work emails, and sends personalized outreach without manual handoffs.

Would you be open to a quick 10-minute conversation this week?

Best,
Priyanshu`;

  const html = `
    <p>Hi ${firstName},</p>

    <p>I came across ${lead.companyName} and thought this might be relevant.</p>

    <p>I have been working on an automated outreach pipeline that starts from one company domain, finds similar companies, identifies decision-makers, verifies work emails, and sends personalized outreach without manual handoffs.</p>

    <p>Would you be open to a quick 10-minute conversation this week?</p>

    <p>Best,<br>Priyanshu</p>
  `;

  return { subject, text, html };
}