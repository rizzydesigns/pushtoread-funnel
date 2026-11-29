# PushToRead funnel

A static landing page and 6 step reading focus diagnostic for pushtoread.com. Readers answer five questions, enter their email, and get a reader profile, a free 3 day starter drill, and an offer for the paid 21 Day Reading & Focus Drill Protocol. The paid workbook lives on the checkout platform, never in this repo.

## Files

```
index.html   Page structure and copy
styles.css   All styles (mobile first)
app.js       Quiz data, scoring, results, email handling
CNAME        Custom domain for GitHub Pages
.nojekyll    Tells GitHub Pages to serve files as is
README.md    This file
```

## Brand images

Put two files in an `assets` folder. Names must match exactly, all lowercase.

```
assets/logo.png            Stacked emblem, shown in the top bar (square works best)
assets/header-banner.png   Wide lockup (transparent background), shown as the masthead strip
```

If either file is missing, the site shows a styled text wordmark in its place, so nothing looks broken. To use JPG files instead, change the two `src` values in `index.html`.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000

## Configure

Open `app.js` and edit the `CONFIG` object at the top.

| Setting | What it does |
|---|---|
| `CHECKOUT_URL` | Your Gumroad or Lemon Squeezy product link |
| `CHECKOUT_PLATFORM_NAME` | Shown under the buy button, for example "Gumroad" |
| `PRICE_LABEL` | For example "$19". Empty hides the price |
| `REFUND_NOTE` | Optional refund line. Empty hides it |
| `EMAIL_WEBHOOK_URL` | Where emails get sent. Empty means placeholder mode |

The checkout link automatically gets `utm_source`, `utm_medium`, `utm_campaign`, and `archetype` added so you can see which profiles buy.

## Wire up email later

Right now emails are not saved anywhere. Pick one of these and paste its endpoint into `EMAIL_WEBHOOK_URL`.

* A form backend like Formspree
* An email tool with a form endpoint like Kit, MailerLite, or Buttondown
* A small Cloudflare Worker that forwards to your email tool

The site sends this JSON:

```
{ email, newsletterOptIn, archetype, score, band, goal, time, source, submittedAt, pageUrl }
```

Substack has no official public signup API. Either send people to the Substack page or import collected emails into Substack by hand.

When you set a webhook, add its domain to `connect-src` in the Content Security Policy at the top of `index.html`, or the browser will block the request. Example `connect-src 'self' https://formspree.io`.

## Deploy

1. Push to `main`.
2. Repo Settings, then Pages. Source is Deploy from a branch, `main`, `/ (root)`.
3. Custom domain `pushtoread.com`. Tick Enforce HTTPS once the certificate is ready.

## Cloudflare DNS

| Type | Name | Content |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | YOURUSERNAME.github.io |

Keep them DNS only (grey cloud) until GitHub issues the certificate. If you turn the proxy on later, use SSL mode Full (strict).

## Security

Never commit paid files, PDFs, API keys, or tokens. The site stores quiz answers in session storage only. It never stores the email in the browser.

## Build decisions

* Questions 1 to 3 score 0 to 3 each. The profile comes from the highest scoring area, with ties going to feed, then skim, then stamina. A total of 2 or less gives The Steady Reader.
* The checkout button opens in the same tab because Instagram and other in-app browsers handle new tabs badly.
* If the email webhook fails or times out after 6 seconds, results still show. Nobody gets stuck.
* Drill "Done" checkboxes save in local storage so readers can track their 3 days.
* Printing the results page prints only the profile and drill.
