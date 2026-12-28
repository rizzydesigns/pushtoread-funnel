# PushToRead website

Landing page for the PushToRead iPhone app at pushtoread.com. Plain HTML, CSS and JavaScript on GitHub Pages. No build step.

## Files

```
index.html             Landing page
privacy.html           Privacy policy (review before launch)
terms.html             Terms (review before launch)
support.html           Support page and FAQ
styles.css             All styles
app.js                 App Store link setting and mobile menu
CNAME                  Custom domain (pushtoread.com)
logo.png               Logo in the top bar
header-banner.png      Wide wordmark above the download section
favicon.ico, favicon-32.png, icon-192.png, apple-touch-icon.png   Icons
assets/                App screenshots and crops used on the page (JPG)
```

## App screenshots

All page images live in `assets/`:
`screen-today.jpg` (hero), `step-1-cover.jpg` to `step-4-unlock.jpg` (How it works),
and `crop-*.jpg` (feature cards and privacy strip).
To swap one, upload a new file with the same name.
Upload link: github.com/rizzydesigns/pushtoread-funnel/upload/main/assets

## App Store link

Set `APP_STORE_URL` at the top of `app.js` to your live App Store link once the app is approved.
Every App Store button on every page uses it. While it is `"#"`, the buttons read
"Coming soon to the App Store" and do nothing when tapped.

## Run locally

```
python3 -m http.server 8000
```

## Cache busting

When you change `styles.css` or `app.js`, bump the `?v=` number where they are linked in every HTML file.
