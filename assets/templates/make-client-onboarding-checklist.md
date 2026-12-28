# Make.com Client Onboarding — Build Checklist (8 credits per client)

**Flowwren free template · Pricing and limits verified 27 Dec 2026**
Companion to the guide: https://flowwren.github.io/articles/automate-client-onboarding-make.html

> **Why a checklist and not an importable Blueprint JSON?**
> Make Blueprints are version-specific JSON exports. A hand-written Blueprint copied from
> text often imports with broken module IDs and unmapped fields — so instead of shipping a
> file that looks importable but is not, this checklist gives you every module, filter,
> mapping and email you need to build the scenario yourself in about 45–60 minutes.
> Built from Make's documented modules and its pricing page checked on 27 Dec 2026.
> It was **not** executed in a paid Make account before publication — test with
> "Run once" on sample data before switching the scenario on.

---

## 1. What you need

- A Make.com account (the Free plan is enough to start: 1,000 credits/month, 2 active scenarios, 15-minute minimum interval)
- A Google account for Forms, Sheets, Drive, Gmail and Calendar
- Optional: Slack (team alert) and Kit (subscriber + sequence)
- A 12-email sequence outline is in section 8 below

---

## 2. The 9-step canvas (8 billable credits per Full-Service client)

| # | Module (Make app → action) | What to set | Credits |
|---|----------------------------|-------------|---------|
| 1 | **Google Forms → Watch Responses** | Pick your intake form and response sheet. Polling trigger — on Free it runs at most every 15 minutes. | 1 |
| 2 | **Google Sheets → Add a Row** | Spreadsheet = your tracker, sheet = `Clients`. Map `first_name`, `last_name`, `email`, `company`, `plan`, `goals`, `start_date`. Set `status` = `Onboarding` (static text) and `submitted_at` = `{{now}}`. | 1 |
| 3 | **Router** | Two routes. Route 1 filter: `plan` = `Full Service`. Route 2 filter: `plan` = `Lite`. Routers and filters cost **0 credits**. | 0 |
| 4 | **Google Drive → Create a Folder** | Parent folder = your `/Clients` folder. Name: `{{company}} — {{first_name}} {{last_name}}`. | 1 |
| 5 | **Google Drive → Share a File/Folder** | Share the folder ID from step 4 with `{{email}}`. Role: `viewer` (use `editor` only for working documents). | 1 |
| 6 | **Gmail → Send an Email** | To: `{{email}}`. Subject: `Welcome aboard, {{first_name}} — your next 3 steps`. Body: welcome + folder link + kickoff booking link + first invoice date (copy in section 5). | 1 |
| 7 | **Slack → Create a Message** | Channel `#new-clients`. Text: client name, company, plan, start date, goals (copy in section 5). | 1 |
| 8 | **Kit → Add Subscriber** | Email `{{email}}`, tag `client`. Optional — **Kit Free cannot send sequences** (see section 9). Switch this module off if you have no Kit Creator plan. | 1 |
| 9 | **Google Calendar → Create an Event** | 30-minute kickoff placeholder at T+2 days, invite `{{email}}`, put the shared folder link in the description. | 1 |

**Total: 8 billable credits** for a Full-Service client (modules 1, 2, 4, 5, 6, 7, 8, 9).
The Router (module 3) is free. On the **Lite** route (skip modules 5 and 9) a run costs **6 credits**.

---

## 3. Router and filter settings (copy-paste values)

| Where | Field | Operator | Value |
|-------|-------|----------|-------|
| Route 1 filter (Full Service) | `plan` (mapped from Google Forms step 1) | Text: equal to | `Full Service` |
| Route 2 filter (Lite) | `plan` | Text: equal to | `Lite` |
| Google Drive — Create a Folder | Name | Text | `{{company}} — {{first_name}} {{last_name}}` |
| Google Drive — Share a File/Folder | Email address | Text | `{{email}}` |
| Google Drive — Share a File/Folder | Role | Select | `viewer` (or `editor`) |
| Google Calendar — Create an Event | Start | Date | `{{addDays(now; 2)}}` — set the time to your usual kickoff hour |
| Google Calendar — Create an Event | Duration | Number | `30` minutes |
| Google Calendar — Create an Event | Attendees | Email | `{{email}}` |
| Google Sheets — Add a Row | `status` | Text | `Onboarding` |

**Error handling:** right-click the Gmail and Drive modules → *Add error handler* → `Ignore`
or `Break` / `Resume`. One permission hiccup should not kill the whole run.

**Before switching it on:** run *Run once* and submit a test form. Check that the row
appeared, the folder was created and shared, and the email landed in your own inbox first.

---

## 4. Intake form fields (Google Forms)

| Field name | Type | Notes |
|------------|------|-------|
| `first_name` | Short answer | Required |
| `last_name` | Short answer | Required |
| `email` | Short answer | Required — used for sharing, email and calendar invite |
| `company` | Short answer | Required — used in the folder name |
| `plan` | Multiple choice | `Full Service` / `Lite` — drives the Router |
| `goals` | Paragraph | Used in the Slack alert and kickoff prep |
| `start_date` | Date | Used in the Slack alert |

---

## 5. Copy-paste text for the scenario modules

**Gmail — welcome email (module 6)**

Subject:

```
Welcome aboard, {{first_name}} — your next 3 steps
```

Body:

```
Hi {{first_name}},

Thank you for signing up for {{plan}} — I'm glad to be working with you at {{company}}.

Here is what happens next:
1. Your shared folder is ready: {{folder_url}}
2. Book a kickoff time: [your booking link]
3. First invoice date: [date]

If anything is urgent before our kickoff, just reply to this email.

Best,
[your name]
```

**Slack — team alert (module 7)**

```
New client onboarding: {{first_name}} {{last_name}} ({{company}}) — plan: {{plan}} — start date: {{start_date}}
Goals: {{goals}}
```

**Google Calendar — kickoff event (module 9)**

- Title: `Kickoff — {{company}} ({{plan}})`
- Description: `Kickoff call with {{first_name}} {{last_name}} ({{email}}). Folder: {{folder_url}}. Goals: {{goals}}`

> In Make's mapper, replace the `{{...}}` names with the actual mapped pills from the
> Google Forms / previous modules; the names above match the intake form fields.

---

## 6. The Clients tracker sheet (Google Sheets)

Create a tab named `Clients` with this header row. Keep the column names exact.

| Column | Example |
|--------|---------|
| `submitted_at` | 2026-12-27 10:15 |
| `first_name` | Jordan |
| `last_name` | Lee |
| `email` | jordan@acme.example |
| `company` | Acme Studio |
| `plan` | Full Service |
| `goals` | New client portal in 30 days |
| `start_date` | 2027-01-05 |
| `status` | Onboarding |
| `folder_url` | https://drive.google.com/drive/folders/… |

---

## 7. Credit math and plan prices (verified 27 Dec 2026)

| New clients / month | Credits used (× 8) | Fits on | Monthly cost (annual billing) |
|---------------------|---------------------|---------|-------------------------------|
| 10 | 80 | Make Free (1,000 credits, 2 active scenarios) | $0 |
| 50 | 400 | Make Free — keep to 2 active scenarios | $0 |
| 125 | 1,000 | Free credit cap reached; Core gives 10,000 | $0 → $12 |
| 500 | 4,000 | Make Core (10,000 credits, unlimited scenarios) | $12 |

| Make plan | Annual (USD/mo) | Monthly (USD/mo) | Credits |
|-----------|-----------------|------------------|---------|
| Free | $0 | $0 | 1,000 credits · 2 active scenarios · 15-min interval |
| Core | $12 | $16 | 10,000 credits |
| Pro | $21 | $28 | 10,000 credits |
| Teams | $38 | $51 | 10,000 credits |

Make counts a credit for every module action, including the trigger (1 credit per run or
check, even when nothing is new). Routers, filters and error-handler directives are free.
Make Code costs 2 credits per second. Extra credits cost 25% more than the plan rate and
expire at the end of the billing cycle.

---

## 8. The 12-email onboarding sequence

Day 0 is the automatic welcome email from the Make scenario; emails 2–12 follow it.
Keep every email under 150 words and one call to action per email.

| # | Day | Subject line | Goal |
|---|-----|--------------|------|
| 1 | 0 | Welcome aboard, {{first_name}} — your next 3 steps | Set expectations + folder link + booking link |
| 2 | 1 | Your kickoff is on {{date}} — what to bring | Reduce no-shows; ask for access/logins |
| 3 | 2 | One question before we start | Get a reply; surface the real goal behind the form |
| 4 | 3 | Here's exactly how we'll work together | Process + response-time expectations |
| 5 | 5 | Quick win: the first deliverable is live | Show early value; link to the deliverable |
| 6 | 7 | Week 1 recap (3 bullet points) | Build confidence; confirm scope |
| 7 | 10 | What we need from you this week | One clear ask that unblocks the next phase |
| 8 | 14 | How's the first two weeks feeling? | Ask for a quick check-in reply or call |
| 9 | 21 | Your results so far (numbers) | Share 2–3 metrics; tie back to their goal |
| 10 | 30 | Month 1 review + what's next | Plan month 2; mention upgrade or add-ons honestly |
| 11 | 45 | A quick favour (if we've earned it) | Request a testimonial or referral |
| 12 | 60 | Two months in — stay or adjust? | Retention check; offer a scope adjustment |

Paste-ready versions of the first three emails (welcome / materials request / week-1
check-in) are on the Flowwren workbench:
https://flowwren.github.io/tools/email-scripts.html#onboarding

**Ways to send the sequence (checked 27 Dec 2026):**

| Route | Monthly cost | Trade-off |
|-------|--------------|-----------|
| Kit Creator (1,000 subscribers) | $33/mo annual ($39 monthly) | Unlimited visual automations & sequences; easiest setup |
| n8n self-hosted (Community Edition) | €0 license + ~€4.50–6/mo VPS | You run the server, backups and Gmail OAuth |
| Manual broadcasts (Kit Free) | $0 | You copy, paste and schedule 12 emails yourself |

---

## 9. Honest limits — read before you build

- **Kit Free cannot send the sequence.** Kit Free covers up to 10,000 subscribers, unlimited
  forms, landing pages and broadcasts, but visual automations and email sequences start on
  Creator ($33/mo billed annually for 1,000 subscribers; $39 monthly).
- **Make Free allows 2 active scenarios only** and a 15-minute minimum interval.
- **A filter that drops an item still costs the trigger check** — slow polling schedules
  burn 1 credit per check even in quiet weeks.
- **Runs stop at the 1,000-credit cap** on Free until you add credits or upgrade.
- **This checklist is desk research**, not a paid-account run: module names and limits come
  from Make's documented apps and pricing page checked on 27 Dec 2026. Always test with
  *Run once* before switching the scenario on.

---

## 10. Sources (checked 27 Dec 2026)

1. Make.com pricing — plans, credits, Free/Core/Pro/Teams limits — https://www.make.com/en/pricing
2. Make Help — operations and credits reference — https://help.make.com/operations
3. Make Help — extra credits (25% additional cost, validity) — https://help.make.com/extra-credits
4. Kit pricing — Creator $33/mo annual, $39 monthly — https://kit.com/pricing
5. Kit Help Center — The Kit Free plan — https://help.kit.com/en/articles/16627071-the-kit-free-plan
6. n8n Community license (Sustainable Use License) — https://docs.n8n.io/n8n-community-license
7. Hetzner Cloud price list (CX23 €5.49/mo net, Nov 2026) — https://cloudtally.eu/hetzner-cloud-prices (third-party tracker)

Flowwren is reader-supported. Some outbound links on the site may be affiliate links,
marked "Affiliate" when active. As of 27 Dec 2026 Flowwren has no active affiliate links.
Full disclosure: https://flowwren.github.io/disclosure.html
