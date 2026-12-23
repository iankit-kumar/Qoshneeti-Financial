# Qoshneeti Financial Services Pvt Ltd

Company website: plain HTML, CSS and JavaScript, with no build step. Hosted on GitHub Pages.

## Run locally

    python -m http.server 8000 --bind 127.0.0.1

Then open http://127.0.0.1:8000

## Test the calculators

    node --test

## Before going live

- Replace the placeholder phone, WhatsApp number, email and ARN in `js/config.js`.
- Have the client approve all text, especially the About and Disclaimer pages.
- Remove the `noindex` line from each HTML page.

## Publish on GitHub Pages

Repository **Settings → Pages → Deploy from a branch**, then choose the branch and `/ (root)`.
