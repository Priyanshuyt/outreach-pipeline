# Automated Outreach Pipeline

This is a Node.js command-line project for the automated outreach pipeline assignment.

The task was to build one program that takes a company domain as input and completes the outreach flow using different APIs. I implemented it as a CLI tool so the whole process can be started with a single command.

Example:

```bash
npm start hubspot.com
```

## My Approach

I divided the project into small modules instead of writing everything in one file.

Each API has its own client file. This makes the code easier to read, test, and debug. The main pipeline file only controls the flow of data from one step to the next.

The flow is:

```txt
Input domain
→ Find similar companies
→ Find decision-makers
→ Resolve work emails
→ Save leads
→ Ask for confirmation
→ Send emails
```

## Why I Used Node.js

I used Node.js because this project mainly depends on API calls, JSON data handling, and command-line execution.

Node.js works well for this because:

* API requests are simple to handle
* Environment variables can be managed cleanly
* The CLI flow is easy to build
* The code can be split into small reusable files

## API Flow

### 1. Ocean.io

The input company domain is first sent to Ocean.io.

Ocean.io returns similar companies based on that domain.

For example:

```txt
hubspot.com → similar companies
```

These company domains are then passed to the next step.

### 2. Prospeo

Prospeo is used to find people from the companies returned by Ocean.io.

I filtered for decision-making roles like founders, directors, heads, vice presidents, and C-level people because those contacts are more useful for outreach.

The output from this step contains details like:

```txt
name
title
company
LinkedIn URL
```

### 3. Eazyreach / Superflow

Eazyreach / Superflow is used to resolve work emails from LinkedIn profile URLs.

The LinkedIn URL received from Prospeo is passed to this API, and the API returns possible work emails with verification status.

Only valid email results are kept for the final lead list.

### 4. Brevo

Brevo is used for sending the outreach email.

Before sending, the program shows the final leads in the terminal and asks for confirmation. This prevents emails from being sent without review.

## Safety Check

I added a confirmation step before sending emails.

The program first displays the leads, then asks:

```txt
Send outreach emails to these leads?
```

If the user selects no, the program stops without sending anything.

## Project Structure

```txt
src/
├── clients/
│   ├── oceanClient.js
│   ├── prospeoClient.js
│   ├── eazyreachClient.js
│   └── brevoClient.js
│
├── utils/
│   ├── http.js
│   ├── clean.js
│   └── csv.js
│
├── config.js
├── emailTemplate.js
├── pipeline.js
└── index.js
```

## File Responsibilities

### `index.js`

This is the entry point of the CLI app. It reads the domain from the command line and starts the pipeline.

### `pipeline.js`

This file controls the full outreach flow. It calls each API step in order and passes the data from one step to another.

### `clients/`

This folder contains separate API client files.

* `oceanClient.js` handles Ocean.io API calls
* `prospeoClient.js` handles Prospeo API calls
* `eazyreachClient.js` handles Eazyreach / Superflow API calls
* `brevoClient.js` handles Brevo email sending

### `utils/`

This folder contains helper functions.

* `http.js` handles API requests and retry logic
* `clean.js` handles domain cleanup, deduplication, and email status checks
* `csv.js` saves resolved leads into a CSV file

### `config.js`

This file loads all API keys and settings from the `.env` file.

### `emailTemplate.js`

This file contains the outreach email subject and body.

## Environment Variables

API keys are not written directly inside the code.

They are stored in a `.env` file and loaded using `dotenv`.

Example variables are provided in `.env.example`.

```env
OCEAN_API_KEY=
OCEAN_URL=

PROSPEO_API_KEY=
PROSPEO_URL=

EAZYREACH_CLIENT_ID=
EAZYREACH_CLIENT_SECRET=
EAZYREACH_TOKEN_URL=
EAZYREACH_URL=

BREVO_API_KEY=
BREVO_URL=
BREVO_SENDER_EMAIL=
BREVO_SENDER_NAME=

MAX_COMPANIES=
MAX_CONTACTS_PER_COMPANY=
MAX_EMAILS=
```

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file in the root folder and add the required API credentials.

## Run

```bash
npm start hubspot.com
```

The domain can be replaced with any company domain.

Example:

```bash
npm start stripe.com
```

## Output

Resolved leads are saved in:

```txt
output/leads.csv
```

The CSV contains:

```txt
name
title
company
domain
LinkedIn URL
email
email status
```

## What I Focused On

I focused on building the project as a real pipeline instead of separate manual scripts.

The main things handled in the code are:

* One command execution
* Data passed automatically between APIs
* Separate API client files
* Environment-based configuration
* Duplicate lead removal
* CSV lead export
* Error handling for API failures
* Manual confirmation before sending emails
* Keeping API keys out of GitHub

## Security

The `.env` file is ignored from GitHub because it contains private API keys.

Generated CSV files are also ignored so lead data is not pushed publicly.
