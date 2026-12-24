# PushToRead website

Landing page for the PushToRead iPhone app at pushtoread.com. Plain HTML, CSS and JavaScript on GitHub Pages. No build step.

## Files

```
index.html             Landing page
privacy.html           Privacy policy (review before launch)
terms.html             Terms (review before launch)
support.html           Support page and FAQ
styles.css             All styles
app.js                 Mobile menu, phone screenshot swap, waitlist form
CNAME                  Custom domain (pushtoread.com)
logo.png               Logo in the top bar
header-banner.png      Wide wordmark above the waitlist
favicon.ico, favicon-32.png, icon-192.png, apple-touch-icon.png   Icons
assets/app-screenshot.png   Optional. Real app screenshot for the phone frame
```

## App screenshot

Upload a portrait iPhone screenshot (about 1179 × 2556) as `assets/app-screenshot.png`.
Until it exists, the phone frame shows a built-in mock reading screen, never a broken image.
Upload link: github.com/rizzydesigns/pushtoread-funnel/upload/main/assets

## Waitlist

Set `WAITLIST_WEBHOOK_URL` at the top of `app.js` to a form endpoint (Formspree, Kit, MailerLite, Buttondown, or a Cloudflare Worker).
It receives `{ email, source, submittedAt, pageUrl }` as JSON.
Then add that endpoint's domain to `connect-src` in the Content Security Policy at the top of `index.html`.
Until then the form shows the thank-you message but sends nothing.

## Run locally

```
python3 -m http.server 8000
```

## Cache busting

When you change `styles.css` or `app.js`, bump the `?v=` number where they are linked in every HTML file.
