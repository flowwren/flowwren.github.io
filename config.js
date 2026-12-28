/* ══════════════════════════════════════════════════════════════════════
   Flowwren — THE ONE CONFIG FILE TO EDIT
   ──────────────────────────────────────────────────────────────────────
   1) Every outbound "partner" link on the site carries data-aff="<key>"
      and gets its href from window.FLOWWREN.partners below.
   2) Right now every entry points to the vendor's official website and
      `affiliate: false` — nothing is an affiliate link yet.
   3) When an affiliate program approves flowwren:
        - replace `url` with your tracking link
        - set `affiliate: true`
      site.js then adds rel="sponsored nofollow noopener" and a visible
      "Affiliate" tag next to that link automatically. No HTML edits.
   ══════════════════════════════════════════════════════════════════════ */
window.FLOWWREN = {
  siteUrl: 'https://flowwren.github.io',
  siteName: 'Flowwren',
  lastVerified: '2026-12-27',
  // Contact = GitHub Issues on the public repo (no mailbox needed).
  contactUrl: 'https://github.com/flowwren/flowwren.github.io/issues',
  repoUrl: 'https://github.com/flowwren/flowwren.github.io',

  partners: {
    // key: { name, url, affiliate }
    make:           { name: 'Make.com',       url: 'https://www.make.com/en/register',        affiliate: false },
    zapier:         { name: 'Zapier',         url: 'https://zapier.com/',                     affiliate: false },
    n8n:            { name: 'n8n',            url: 'https://n8n.io/',                         affiliate: false },
    kit:            { name: 'Kit',            url: 'https://kit.com/',                        affiliate: false },
    ghl:            { name: 'GoHighLevel',    url: 'https://www.gohighlevel.com/',            affiliate: false },
    systeme:        { name: 'Systeme.io',     url: 'https://systeme.io/',                     affiliate: false },
    hubspot:        { name: 'HubSpot',        url: 'https://www.hubspot.com/',                affiliate: false },
    activecampaign: { name: 'ActiveCampaign', url: 'https://www.activecampaign.com/',         affiliate: false },
    zoho:           { name: 'Zoho CRM',       url: 'https://www.zoho.com/crm/',               affiliate: false },
    dashclicks:     { name: 'DashClicks',     url: 'https://www.dashclicks.com/',             affiliate: false },
    activepieces:   { name: 'Activepieces',   url: 'https://www.activepieces.com/',           affiliate: false },
    windmill:       { name: 'Windmill',       url: 'https://www.windmill.dev/',               affiliate: false },
    nodered:        { name: 'Node-RED',       url: 'https://nodered.org/',                    affiliate: false },
    kestra:         { name: 'Kestra',         url: 'https://kestra.io/',                      affiliate: false },
    huginn:         { name: 'Huginn',         url: 'https://github.com/huginn/huginn',        affiliate: false }
  }
};
