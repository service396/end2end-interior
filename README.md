# End2End Interior website

Plain HTML, CSS and a small vanilla JS file. No frameworks and no animation libraries.
Total CSS + JS is about 50 KB before gzip, and the fonts (Jost, Inter) are self-hosted.

## Commands
- `npm install`
- `FIGMA_TOKEN=xxxx npm run images` pulls every photo and the logo from the Figma file, compresses them to WebP and puts them in `static/assets/img/`. Get the token in Figma under Settings > Security > Personal access tokens.
- `npm run build` writes the finished site to `dist/`.
- `npm run dev` builds the site and serves it locally.

## Editing content
All page content lives in `src/build.js`: projects in `PROJECTS`, blog posts in `POSTS`, video testimonials in `VIDEOS`, and FAQs in `FAQS`.
- **Add the full videos (with sound):** run `tools/add-video.sh 1 path/to/video.mp4`, then do the same with 2 and 3 for the other cards, in the order shown on the site. The script compresses each video, keeps the sound, grabs a poster frame and writes the real duration onto the card. Then build and push. Until then, each pop-up plays the 8-second preview clip from Figma.
- **Phone number:** search for `+91 XXXXX XXXXX` and `tel:+910000000000`.

## Backend (forms)
The site has two forms: the consultation form on /contact/ and the newsletter form on /blog/. Both use **Netlify Forms**.
Netlify detects them automatically when you deploy. Submissions appear under Site > Forms, and you can switch on email alerts under Forms > Form notifications.
Spam is filtered with a honeypot field and Netlify's built-in filter.

## Deploy on Vercel (current)
The project is connected to GitHub, so every push redeploys it. `vercel.json` sets the build. The forms post to `/api/submit` (`api/submit.js`), which saves each submission as a private JSON file in the project's Blob store (Vercel > Storage > Blob > `submissions/`).
For an email per submission, add the `RESEND_API_KEY` and `NOTIFY_EMAIL` environment variables in Vercel.

## Deploy on Netlify (alternative)
Connect the repo in Netlify, or drag the `dist/` folder onto app.netlify.com/drop. The build command and publish folder are already set in `netlify.toml`.

## Motion (from the Figma motion spec)
- One easing everywhere: `cubic-bezier(.22,1,.36,1)`.
- Sections fade up 24px, once.
- The hero crossfades every 4s with a slow 1.00 to 1.05 zoom.
- Stats count up over 1.2s.
- On hover, card images scale to 1.03 and titles turn terracotta.
- Video pop-ups fade in over a 40% brown overlay.
- All motion switches off under `prefers-reduced-motion`.

## Still to supply
- Founder photos and names
- Phone number
- Full-length video files. The three clips in `static/assets/video/` are the 8-second previews from Figma
- First video client's name
- Social links
- Studio address for the map
- Answers to FAQs 2 to 4 (currently drafted)
