# T.R.Y. Youth Resilience & Wellness App

Built for **Together for Resilient Youth (T.R.Y.)**, Durham, North Carolina: [try4resilience.org](https://try4resilience.org)

**Awareness. Regulation. Resilience.**

A mobile-friendly web app that introduces young people to the **Community Resiliency Model (CRM)®** and helps them use practical wellness skills in everyday life. It was developed in connection with **Together for Resilient Youth (TRY)**. It isn't tied to any school, so any community, school, or organization can use it.

> CRM was developed by the [Trauma Resource Institute](https://www.traumaresourceinstitute.com). See [Before launch](#before-launch) for the reviews and permissions to get before public use.

---

## What's inside

### For young people (`index.html`)
| Area | What it does |
|---|---|
| **Home** | Greeting, one-tap check-in, Help Now! shortcut, monthly theme, upcoming events, news |
| **Learn** | How the nervous system works: interactive gas/brake explainer, an animated **zone wave** (High / Resilient / Low), myth-or-fact flip cards |
| **Check-in** | A 4-step flow: pick your zone (and intensity), notice body sensations, note what bumped you, then get matched skills |
| **Skills** | All six CRM skills (Tracking, Resourcing, Grounding, Gesturing, Help Now!, Shift and Stay) with **guided practice**: step-by-step prompts, a timer, and a "where are you now?" check at the end |
| **Community** | Monthly theme, creative activities (art, music, dance, poetry, writing), events and workshops (with *Add to calendar*), announcements, and a resource library |
| **My space** 🔒 | Check-in history chart, private reflections with prompts, personal **resource kit**, download/delete my data |
| **Get support** | 911, 988 Suicide & Crisis Lifeline, Crisis Text Line, trusted adults. A support prompt also appears if a check-in or reflection mentions self-harm |

### For program leaders (`admin.html`)
- **Dashboard**: counts, review queue, theme status for this month and next, upcoming events, recent activity
- Manage **educational resources, monthly themes, announcements, creative activities, and events/workshops**
- **Review before publication**: `Draft → In review → Published` (→ Archived)
  - *Content editors* write drafts and submit them for review
  - *Program leads* approve and publish, return items with notes, unpublish, and delete
- **Preview as youth**: see exactly what young people will see before publishing
- **Activity log** of every content change
- **No access to youth data**: the admin page doesn't even load the code that reads it

---

## Privacy design

Young people's **check-ins, reflections, resource kits, and practice history never leave their device.** They're stored in the browser (`localStorage`) by `js/private.js`, a file the admin dashboard never loads. There are no youth accounts, emails, or tracking. The database schema has **no tables** for this data, so admins can't access it even by accident.

Young people can download or delete everything from **My space → Privacy**.

---

## Run it locally

No install or build step is needed.

```bash
# Option 1: just open the file
#   double-click index.html (admin: admin.html)

# Option 2: a tiny local server (recommended)
python3 -m http.server 8000
# then open http://localhost:8000  and  http://localhost:8000/admin.html
```

On Windows with WSL, run option 2 inside WSL and open the link in your Windows browser.

**Try the admin flow:** open `admin.html`, sign in as a *Content editor*, create an announcement, and **Submit for review**. Sign out, sign back in as a *Program lead*, open the **Review queue**, and **Approve & publish**. Then refresh the youth app and it's there.

> In this prototype, content edits are saved in *your* browser only, so other people won't see them. Connecting a database (below) makes content shared.

## Put it online (GitHub Pages)

1. Push this repo to GitHub.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then branch `main`, folder `/ (root)`.
3. Your app will be at `https://<your-username>.github.io/try-resilience-app/`.

---

## Project structure

```
index.html          youth app shell (nav, header, footer)
admin.html          admin dashboard shell (does NOT load private.js)
css/styles.css      all styles: colors/fonts are CSS variables at the top
js/util.js          helpers: safe HTML escaping, mini-markdown, dates, icons
js/content.js       CRM curriculum (zones, six skills), content schemas, starter content
js/store.js         shared program content + review workflow + audit log  <- swap for a real backend here
js/private.js       youth-only private data (on-device)
js/render.js        HTML for themes/events/activities/resources (used by both apps)
js/app.js           youth app screens + router
js/admin.js         admin screens, roles, review workflow
supabase/schema.sql production database with row-level security
```

Everything is plain HTML, CSS, and JavaScript with no frameworks, so it's easy to read and change. The URLs look like `index.html#/skills/grounding`, which means it works on any static host.

### Common changes
- **T.R.Y. details** (mission, vision, values, programs, contact email, links): all in `TRY.ORG` at the top of `js/content.js`.
- **Logo:** the header shows a text badge. To use the official T.R.Y. logo, add the file (e.g. `img/try-logo.png`) and swap the `<span class="brand-mark">` in `index.html` and `js/admin.js` for an `<img>`.
- **Brand colors:** the `--tide` (indigo) and `--rz` (green) variables in `css/styles.css`.
- **Colors and fonts:** edit the variables at the top of `css/styles.css`.
- **Skill wording or steps:** `TRY.SKILLS` in `js/content.js`. Have a CRM-certified teacher review any changes.
- **A new content field** (e.g. "age range" on activities): add it to `TRY.SCHEMAS` in `js/content.js`. The admin form updates automatically, and you can then display it in `js/render.js`.
- **A new youth screen:** write a `viewSomething()` function in `js/app.js` and add it to `ROUTES`.

---

## Going to production

The prototype is fully interactive, but two things must change before real launch:

1. **Real sign-in for admins.** The demo sign-in has no password.
2. **Shared content storage.** Right now admin edits live in one browser.

The plan, using [Supabase](https://supabase.com) (free tier is enough to start):

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor. It creates the content table, the staff roles, an append-only audit log, and **row-level security** so the rules (only leads publish, the public only sees published items) are enforced by the database itself, not just the UI.
2. Turn on email (magic link) sign-in under Auth and invite your program leaders. Add each one to the `staff` table as `editor` or `lead`.
3. In `js/store.js`, replace the `localStorage` calls inside `TRY.content` with Supabase queries (load `@supabase/supabase-js` from a CDN). Keep the same function names, and the screens won't need to change.
4. Replace `loginView()` in `js/admin.js` with Supabase Auth sign-in, and read the role from the `staff` table.
5. Leave `js/private.js` alone. Youth data should stay on the device.

The schema hasn't yet been run against a live Supabase project, so test it in a development project first.

---

## Before launch

This is a wellness platform for minors, so please do these before public use:

- [ ] **CRM review and permission.** CRM® is a registered model of the Trauma Resource Institute. Have a CRM-certified teacher review all skill content, and confirm with TRI how the CRM name and materials may be used.
- [ ] **Program sign-off.** Have T.R.Y. leadership (Dr. Wanda Boone) approve the use of the T.R.Y. name, the mission and values text, the program descriptions, and the contact email shown in the app.
- [ ] **Official logo and colors.** Get the T.R.Y. logo file and brand colors from T.R.Y. and swap them in.
- [ ] **Safety protocol.** Confirm the crisis resources are right for your region, and decide how staff respond if a young person discloses something at an event.
- [ ] **Age and consent.** If users may be under 13, review COPPA (US). The app collects no personal data by design. Keep it that way, or get legal advice before adding accounts or analytics.
- [ ] **Accessibility check.** Test with a screen reader and keyboard only, and check color contrast.
- [ ] **Youth testing.** Have a few teens try it and tell you what's confusing or cringey.
- [ ] **Starter content.** All events, dates, and announcements in the starter content are samples. Replace or unpublish them in the admin dashboard.

## Ideas for next features
- Spanish and other languages
- Offline support (installable PWA)
- Printable resiliency plan from the resource kit
- Audio-guided practice for each skill
- Opt-in, anonymous, aggregate insights for program leaders (with family and advisor review)
