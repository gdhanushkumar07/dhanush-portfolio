# Dhanush Kumar — Portfolio

Personal portfolio built with Next.js 15 (App Router), React 19, Tailwind CSS 4 and GSAP. The homepage is a scroll-driven expedition: visitors set out from a campsite, follow a route on an expedition map through five waypoints (Explorer, Toolkit, Discoveries, Milestones) and arrive at the destination beacon. Every page is generated statically, and there's no backend or database. All content lives in one JSON file that you can edit through a browser-based admin at `/admin`.

- **Live:** https://dhanush-portfolio-ebon-rho.vercel.app
- **Content:** [`data/portfolio-content.json`](data/portfolio-content.json)
- **Resume:** [`public/Dhanush-resume.pdf`](public/Dhanush-resume.pdf)

## 1. Run locally

Requires Node.js 18.18 or newer.

```bash
npm install
cp .env.example .env.local     # optional: add your Formspree endpoint (see §8)
npm run dev                    # http://localhost:3000
```

Production build: `npm run build && npm start`.

## 2. Project layout

```
app/
  page.tsx              Public portfolio (reads the JSON at build time)
  admin/page.tsx        Admin editor (/admin)
  not-found.tsx         Custom 404
components/site/        Public site: Hero (basecamp), Journey (map + scenes + GSAP choreography),
                        Scene (sky + landscape), CaseStudy, Contact form
components/admin/       Admin shell, form controls and section editors
data/portfolio-content.json   ← all editable content
lib/content.ts          Content types + validation
lib/storage.ts          localStorage drafts, checkpoints, passcode lock
lib/contact.ts          Contact form validation + Formspree submission
public/                 Resume PDF and other static files
```

## 3. How content editing works

The public site is built from `data/portfolio-content.json`. The admin is a convenient editor for that file. It runs entirely in your browser:

| Action | Where it lives | Who sees it |
| --- | --- | --- |
| Editing in `/admin` (autosaves) | This browser's localStorage | Only you, in this browser |
| **Preview** (`/?preview=draft`) | This browser | Only you, in this browser |
| **Publish** (download the JSON) | A file on your computer | No one yet |
| Commit the JSON and deploy | The repository and Vercel | **Every visitor** |

Nothing you do in `/admin` changes the live site until the exported file is committed and deployed.

### Open the admin

1. Go to `/admin` (locally: http://localhost:3000/admin).
2. On first visit in a browser, set a passcode (6+ characters). After that, enter it to unlock.
3. Use **Logout** in the sidebar when you're done. Closing the tab also ends the session.

### Edit content

Use the sidebar sections: Hero & Profile, About, Projects, Skills, Achievements, Education, Resume & Files, Social Links and Contact Information. Every change autosaves to the browser within half a second. The status bar at the top shows whether your draft differs from the published content.

- **Projects:** add, duplicate, delete and reorder projects. Each project opens in an editing workspace with **Save changes** / **Cancel**. The first three projects that are both **Published** and **Featured** become the discoveries on the expedition, in list order. Unpublished projects stay in the file but are never sent to visitors' browsers. The first four **Features** are shown as the discovery's highlights.
- **Images:** the best option is to put the file in `public/projects/` and enter `/projects/name.webp`. Uploading in the admin also works: the image is resized and embedded in the JSON, which makes the file bigger.
- **Skills:** add, rename, remove and reorder skills (pasting a comma-separated list works too) and categories.
- **Achievements / Education:** add, edit, reorder and delete entries; attach certificate and project links.

### Save, restore and preview drafts

- Drafts persist across refreshes and browser restarts in the same browser.
- **Overview → Save checkpoint** keeps a snapshot (up to 10). A checkpoint is also saved automatically before every import, restore and discard.
- **Overview → Discard draft** goes back to the published content.
- **Preview** (top bar) opens the full site with your draft and a banner saying it's a preview.

### Export / import

**Import / Export → Export content** downloads the current draft as JSON, even if it's unfinished. **Import content** loads such a file in any browser. It's validated first, and your current draft is checkpointed before it's replaced.

### Publish

1. **Import / Export → Download updated content** (or **Export changes** in the top bar). If anything is invalid (empty required fields, malformed URLs or emails, duplicate IDs, no published projects), nothing is downloaded and the problems are listed.
2. Replace `data/portfolio-content.json` in the repository with the downloaded `portfolio-content.json`.
3. Commit and push:
   ```bash
   git add data public
   git commit -m "Update portfolio content"
   git push
   ```
4. Vercel rebuilds automatically. Once the deployment finishes, every visitor sees the new content.

You can also edit `data/portfolio-content.json` by hand. The admin is optional.

## 4. How the scroll journey works

- `components/site/Journey.tsx` builds the expedition map from the content: one waypoint per scene and per discovery, joined by a smooth SVG route.
- GSAP ScrollTrigger maps each scene's scroll position to a "leg" of the route. The amber route is revealed with `stroke-dashoffset`, and the marker follows it with `getPointAtLength`. The compass needle points at the next waypoint.
- On desktop the map is sticky beside the content, and the Discoveries stage is pinned while the projects take turns. On mobile the map becomes a compact trail under the navigation bar.
- The sky behind everything is fixed. Each scene fades in its own tint, and the moon travels slowly across it.
- With `prefers-reduced-motion`, nothing is pinned or animated in; all content is visible and the map still tracks the scroll.

## 5. Replace the resume

1. **Resume & Files → Upload new PDF** (max 2.5 MB). Preview it next to the current one.
2. **Download for repository** saves it with the configured file name (currently `Dhanush-resume.pdf`).
3. Put it in `public/`, replacing the old file, then commit and deploy as above.

To use a different file name, change **Resume file path** (e.g. `/Dhanush-Kumar-2026.pdf`), add that file to `public/`, and publish the JSON. **Download file name** controls what visitors' downloads are called.

## 6. About the admin lock

The passcode is a **convenience lock**, not real security. The site is static: its code and published content are public, and anyone with browser devtools can get past a client-side check. Here's what it does do:

- No passcode is in the source code. It's set per browser, and only a salted SHA-256 hash is stored.
- Failed attempts are slowed down, and sessions end when the tab closes.
- It can't publish anything. Publishing requires write access to the GitHub repository.

Don't put private data, API keys or tokens into the content. **Forgot passcode?** "Reset this browser" on the login screen clears the lock along with that browser's local drafts. The live site isn't affected.

## 7. Deploy to Vercel

Nothing special is needed. Vercel detects Next.js; the build command is `next build` and the output is static. No server, database or secrets are required.

## 8. Contact form (Formspree)

The contact form opens from **Contact me** at the final destination. It posts to [Formspree](https://formspree.io), which emails each message to you.

1. Create a free Formspree account and a new form. Set the form's email to the inbox you want messages in, and verify it.
2. Copy the form endpoint (looks like `https://formspree.io/f/abcdwxyz`).
3. **Locally:** add it to `.env.local`:
   ```
   NEXT_PUBLIC_FORMSPREE_ENDPOINT=https://formspree.io/f/abcdwxyz
   ```
4. **On Vercel:** Project → Settings → Environment Variables → add `NEXT_PUBLIC_FORMSPREE_ENDPOINT` for Production (and Preview if you like), then **redeploy**. The value is baked in at build time, so adding the variable without redeploying won't change anything.
5. **Test it:** open the site, choose **Contact me** at the end of the journey, send a message, and confirm it arrives in your inbox (the first submission may ask you to confirm the form in the Formspree dashboard).

How the form behaves:

- It validates name, email format, subject and message before sending, and focuses the first invalid field.
- Success is shown **only** after Formspree confirms delivery. Errors (rate limits, rejected input, network failures) show a specific message plus a "send it by email instead" link, and your typed message is kept.
- The button is disabled while sending, so a message can't be submitted twice.
- A hidden `_gotcha` honeypot field filters out basic spam bots.
- **If the endpoint isn't set**, the form never pretends to send. The button becomes "Open in email app" and opens the visitor's mail client with the message pre-filled. In development, a note explains how to configure it.

The endpoint is the form's public action URL, not a secret, so it's safe in a `NEXT_PUBLIC_` variable. Never commit `.env.local`.
