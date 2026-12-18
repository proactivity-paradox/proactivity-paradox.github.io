# proactivity-paradox.github.io

Website for **ProDox — The Proactivity Paradox: Rethinking Initiative, Agency, and Control in Human–AI Interactions**, a workshop at CHI 2027.

Plain static site for GitHub Pages: `index.html` + `assets/css/style.css` + `assets/js/paradox.js` (hero starfield, the paradox demo: one calendar scenario at four levels of AI initiative, and the countdown to the next deadline) + `assets/js/site.js` (past-deadline strike-through, nav highlighting, back-to-top, mailing-list signup, fade-in on scroll), no build step.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Updating

- **Organizer photos:** see [`images/organizers/README.md`](images/organizers/README.md).
- **Hero background:** a faded Pittsburgh night skyline (public domain); source in [`images/hero/README.md`](images/hero/README.md).
- **Coming soon:** still to fill in when final: keynote speakers (the `class="soon"` note in Program) and the exact workshop day (the Workshop card in Important Dates): `grep -n -i 'soon' index.html`. The OpenReview venue link appears in the Submission deadline card, the "Submit through" row and the "Submit on OpenReview" button.

## Mailing list ("Stay in the loop")

GitHub Pages can't store anything, so the signup form sends each email address to a **Google Form**. The addresses collect in that form's Google Sheet.

**One-time setup** (best done from a shared organizer Google account, so the list doesn't depend on one person):

1. Create a Google Form with a single **Short answer** question named "Email". Under Settings → Responses, turn **off** "Collect email addresses" and "Limit to 1 response", so people don't need to sign in.
2. In the Responses tab, click **Link to Sheets**. This is the list.
3. Find the two IDs: open the form's preview (eye icon), right-click the page → View source, and search for `entry.`. Copy the number for the Email question, e.g. `entry.123456789`. The form's address ends in `/viewform`; the submit address is the same with `/formResponse` at the end.
4. In `index.html`, fill in the form tag:
   ```html
   <form class="signup" id="signup" …
         data-gform="https://docs.google.com/forms/d/e/FORM_ID/formResponse"
         data-gform-field="entry.123456789"
   ```
5. Test it on the live site and check that the address shows up in the Sheet.

Until both values are filled in, the button opens a pre-filled email to `data-fallback` (Yanqi) instead, so nothing is lost.

**Sending updates:** copy the Email column and paste it into **Bcc** (never To or Cc). Add a line such as "Reply 'unsubscribe' to be removed", and delete those rows from the Sheet when people reply. If the list grows past a few hundred, or you'd like automatic unsubscribe links, import the Sheet into a newsletter service such as Mailchimp or MailerLite (both have free tiers).
