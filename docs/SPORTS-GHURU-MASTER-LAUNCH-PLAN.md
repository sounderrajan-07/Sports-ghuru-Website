# Sports Ghuru — Verified Audit & Master Launch Plan (2-Day Web Submit + 1-Month App)

> **Date:** 30 December 2026  
> **Audited Against:** Live repository (`apps/web`, `apps/api`, `packages/shared`) + Owner's Stand-Out Plan & Web/App Split  
> **Core Strategy:** **Web = Public Showcase + Discovery + Bookings + News + Share Landing Pages.** **App = Daily Habit + Offline Scoring + Celebrations + Push.**

---

## 1. Executive Verdict on Your Plan

Your core thesis is **100% right** — copying competitors' "website is just an app-download funnel" is a trap. Keeping every match, academy, tournament, news article, invite, and passport open **with zero login wall and zero app wall** is your sharpest edge against CricHeroes and Playo (and validates the model Kabaddi Adda already proved for Kabaddi).

However, **three strategic upgrades** make your plan much stronger and realistically shippable in **48 hours**:

1. **Don't waste Day 1 rebuilding what's already verified done.** A live audit of the repo shows several items on your checklist are already built (`Navbar` Diamond Spark logo, clean login pages with no leaked demo creds, guest OTP-free trial form, raw-enum sanitizer & permission guards on `MatchScoreboardPage`, and full manual `NewsArticle` CMS fields for News Ghuru / Amaze Times).
2. **Fix the silent killer your plan missed: WhatsApp/OG crawlers ignore React `useSeo()`.** Right now `apps/web/index.html` has **zero `og:image`** and still says `"7+ sports"`. Client-side meta tag updates inside React (`useSeo`) will *not* render article/match thumbnails inside WhatsApp previews unless you add a default brand `og:image` immediately (Day 1) and an optional lightweight crawler-friendly HTML meta endpoint on Vercel/API (Week 1).
3. **Cut scope ruthlessly to trust-first shipping.** For a 2-day web submit, **nothing hurts more than a dead footer link, a half-baked facility card with only a `tel:` button, an old logo in the footer, or publicly open `/dev/animations` & `/demo/celebration` routes.** Fix those exact P0s first — they take hours, not days, and turn the site from "feature-heavy prototype" into "launch-ready Chennai sports platform."

---

## 2. Live Codebase Audit — Reality vs Your Plan

| Check | Status in Codebase | Exact Evidence & Impact |
| :--- | :--- | :--- |
| **Demo credentials in login UI** | ✅ **CLEAN** | `LoginPage.tsx`, `RegisterPage.tsx`, and `AdminLoginPage.tsx` contain no hardcoded demo emails/passwords. |
| **Header logo (Diamond Spark)** | ✅ **DONE** | `Navbar.tsx` uses `GhuruEyeMark` + italic `SPORTS` white + `GHURU` blue→cyan→emerald wordmark. |
| **Desktop nav simplification** | ✅ **MOSTLY DONE** | Already capped at `Home, Live Scores, Scoring, Athletes, Academies + More`. Optional tweak: swap `Scoring` ↔ `Turfs`/`Tournaments` or `News` for web-first discovery. |
| **Public match raw enums & scorer perms** | ✅ **DONE** | `MatchScoreboardPage.tsx` uses `humanMatchStatus(match.status)` and gates Broadcast Overlay + Highlight Video behind `viewerCanBroadcast` / `viewerCanScore`. |
| **Guest trial booking (no OTP)** | ✅ **DONE** | `TrialRequestModal.tsx` posts to `/trials/request` (`optionalAuth`), short form + guardian consent + QR pass. |
| **News Ghuru / Amaze Times schema** | ✅ **READY** | `NewsArticle` already has `sourceAttribution`, `coverCredit`, `titleTa/contentTa`, `tamilStatus`, `ogImageUrl`, `linkedMatchId/TournamentId/AthleteId/AcademyId`, and `POST /news/:slug/share`. **Zero DB migration needed.** |
| **Razorpay checkout safety** | ✅ **GOOD** | `razorpay.ts` lazy-loads checkout and requires server-side signature verification. Still verify live vs test env keys on Vercel before submit. |
| **Legal / Trust pages (`/privacy`, `/terms`, `/refund`, `/contact`, `/child-safety`)** | ❌ **P0 GAP** | `Footer.tsx` renders Privacy, Terms & Child Safety as **dead `<span>` elements**, and `App.tsx` has **no routes** for any of them (all redirect to `/`). **No Refund Policy** exists for Razorpay compliance. |
| **Footer logo & brand wordmark** | ❌ **P0 GAP** | `Footer.tsx` still displays the old `<Trophy>` icon and `SPORTSGHURU` emerald text instead of Diamond Spark `GhuruEyeMark`. |
| **Public `Admin Gateway` link in Footer** | ❌ **P0 GAP** | `Footer.tsx` publicly renders `<Link to="/admin">Admin Gateway</Link>`. Remove before public submit (admins use `/admin` directly). |
| **OG tags & WhatsApp preview (`index.html`)** | ❌ **P0 GAP** | Missing `og:image`, `twitter:card` is `summary` (not `summary_large_image`), description says `"across 7+ sports"` (now 12), and WhatsApp crawler won't see SPA `useSeo()` updates. |
| **Turfs / Facilities booking & light theme** | ❌ **P0 GAP** | `FacilitiesPage.tsx` only has `<a href="tel:...">Call Venue</a>` — no WhatsApp CTA, no guest enquiry form, no empty state, and hardcoded `bg-slate-950` (breaks light theme). |
| **News article share & credit honesty** | ⚠️ **P1 GAP** | `NewsDetailPage.tsx` only copies link (no direct WhatsApp button), has no related Trial/Scores CTA box, and defaults missing credits to `"Sports Ghuru Exclusive Photography"` / `"Verified Source"` (misleading for external News Ghuru / Amaze Times articles). |
| **Dev/Demo routes public exposure** | ⚠️ **P1 GAP** | `/dev/animations` and `/demo/celebration` are publicly accessible in `App.tsx` without admin/dev guard. |
| **Mobile bottom nav (web focus)** | ⚠️ **P1 TWEAK** | `MobileBottomNav.tsx` currently shows `Home, Scores, Create, Athletes, Profile`. For web showcase/booking focus, `Home, Scores, Book, News, Profile` drives higher conversion — keep `+ Create` inside Desktop/User Drawer or make `Book` open quick sheet (`Trial / Turf / Match`). |
| **Footer partner links** | ⚠️ **P2 GAP** | Missing News Ghuru, Amaze Times, Refund Policy, Contact page, and real legal URLs. |

---

## 3. Better Web vs App Split (Keep It Sharp)

**One rule:** If a user discovers it via Google or WhatsApp, or does bulk admin work → **Web primary**. If a user does it on a dusty ground with weak 4G or checks it daily → **App primary**.

| Surface Decision | Features | Action for 2-Day Web Submit |
| :--- | :--- | :--- |
| **Web Showcase (LIVE & LOUD)** | Home, Live Score Center, Academies + Free Trial, News (3 streams), Tournaments, Coaches, Camps, Events, Courses, Leaderboards, Public Match Scoreboard, Public Athlete Passports, Invite Accept, Certificate Verify | Keep fully open (zero login wall), polish UI/empty states/SEO/OG/light theme |
| **Web Enquiry-First (NO FAKE SLOTS)** | Turfs / Facilities (`FacilitiesPage.tsx`) | Upgrade `Call Venue` to **Call + WhatsApp + Guest Enquiry Form** + honest `"List your turf"` empty state until real slot inventory/payments are live |
| **Flag OFF / Gate for Public Web Submit** | `/dev/animations`, `/demo/celebration`, public AI beta Q&A/predictor claims, auction public promo, reward economy (`scratch/spin`), public talent-discovery search, `Giannis` provisional avatar in marketing strips | Gate `/dev/*` & `/demo/*` behind admin/dev role (or flag); leave backend intact for Month-1 App build |
| **App Primary (1-Month Publish Build)** | Offline-first scoring queue + instant tap sync, 136 live celebrations wired into scorer buttons, push notifications + WhatsApp fallback, role-specific homes, daily Top 10 hooks, full Choose Your Icon studio, camera poster/QR workflows, scorer gig alerts | Freeze API contracts & design tokens during web sprint; execute Weeks 1–4 roadmap below |

---

## 4. Exact News Workflow (Manual — News Ghuru + Amaze Times + App News)

Since portals are **not connected via API**, map your manual editorial team directly onto the existing `NewsArticle` model (zero schema work needed!):

| Stream | Source Team Input | Exact CMS Fields to Fill | Priority on Home |
| :--- | :--- | :--- | :--- |
| **1. Sports Ghuru App News** | Tournament heroes, MVP of the week, academy trial stories, leaderboard records (or internal AI Reporter draft → human edit) | `category`: `Tournament News` / `Academy Spotlight` / `Athlete Story` / `Match Report`<br>`sourceAttribution`: `Sports Ghuru Desk`<br>Fill `linkedTournamentId` / `linkedAcademyId` / `linkedMatchId` | **Top 2–3 cards** (unique content nobody else has!) |
| **2. News Ghuru (TN Sports)** | Internal WhatsApp/Drive batch (text + cleared photo + original URL if published) | `sourceAttribution`: `News Ghuru`<br>`coverCredit`: exact confirmed photo credit<br>`titleTa`/`contentTa` + approve `tamilStatus: 'APPROVED'` only when Tamil is reviewed | Mix into latest 6 |
| **3. Amaze Times (Features)** | Monthly magazine sports pages, youth features, interviews | `category`: `Athlete Story` / `School/College` / `Women & Girls`<br>`sourceAttribution`: `Amaze Times (Issue/Month)`<br>`coverCredit`: confirmed credit | Feature rail / magazine slot |

**Rules to enforce:**
- Never show `"Sports Ghuru Exclusive Photography"` or `"Verified Source"` fallback if credit is empty — hide the blank credit or show `"Photo courtesy: News team"`.
- Only toggle EN/தமிழ் when `tamilStatus === 'APPROVED'` (already enforced in `NewsDetailPage.tsx`!).
- Add a **WhatsApp Share button** + **bottom CTA box** (`"Book a Free Trial"` / `"View Live Scores"`) on every article so readers convert into leads.
- Launch target: **12–20 real articles manually entered** before submit; morning + evening batch daily after launch.

---

## 5. Upgraded 2-Day Web Sprint (Hour-by-Hour Execution Plan)

### Day 1 — Close Every P0 Blocker (No New Features!)

**Block 1 (2 hrs) — Trust, Legal & Brand Sweep**
- [ ] Create real routes + clean bilingual-ready pages in `App.tsx`: `/privacy`, `/terms`, `/refund`, `/child-safety`, `/contact`, `/about`.
- [ ] Replace dead `<span>` tags in `Footer.tsx` with real `<Link>`s, add **Refund Policy** + **News Ghuru / Amaze Times** credits, **remove `Admin Gateway` link**, and swap `<Trophy>` logo to **`GhuruEyeMark` + Diamond Spark wordmark**.
- [ ] Add `og:image` (1200×630 Diamond Spark banner), `twitter:card="summary_large_image"`, and update `"7+ sports"` → `"12 sports"` in `apps/web/index.html`.
- [ ] Guard `/dev/animations` and `/demo/celebration` behind `SUPER_ADMIN` / `SPORTS_ADMIN` (or `import.meta.env.DEV`) so public visitors don't hit dev tools.

**Block 2 (2 hrs) — Facilities, News & Light-Theme Polish**
- [ ] Upgrade `FacilitiesPage.tsx`: add theme-aware classes (fix light mode!), honest empty state (`"List your turf"`), **WhatsApp enquiry button**, and clean guest enquiry modal/fallback.
- [ ] Upgrade `NewsDetailPage.tsx`: remove misleading default `"Exclusive Photography"` / `"Verified Source"` fallback, add **one-tap WhatsApp share**, and add bottom conversion CTA (`Book Free Trial` + `Live Scores` + linked academy/tournament card if set).
- [ ] Check homepage (`HomePage.tsx`) order matches: *Hero Search (Academy/Turf/Tournament) → Live/Recent Scores → Sports Strip → Academies (Book Free Trial) → Turfs → Tournaments → News Rail (6) → Passport Showcase → Organiser/Academy/Coach/Scorer B2B strip → Honest "App Coming Soon" notify strip → Footer*.

**Block 3 (2 hrs) — Data Audit & Manual Content Load**
- [ ] Purge or hide any fake/stale seed live scores, invented ratings, or past-date "LIVE" matches in Neon DB.
- [ ] Confirm `DATABASE_URL` in **Vercel** points to the new Neon pooler host (`ep-delicate-paper-...`) before retiring the old DB.
- [ ] Verify Razorpay env mode (`live` keys OR temporarily hide online-payment CTA and show honest *"Pay at venue / Organiser confirms"*).
- [ ] Editor loads first **12–20 real articles** (App News + News Ghuru + Amaze Times) with proper `sourceAttribution` and cleared images.

### Day 2 — End-to-End Proof, Mobile QA & Submit

**Block 1 (2 hrs) — Functional Smoke Tests (Real Browser + Real Phone)**
- [ ] Guest (logged-out) books a free trial at an academy → confirmation screen + QR pass → lead appears in `/academy-portal` & `/admin`.
- [ ] Guest submits turf enquiry / WhatsApp click, tournament enquiry/registration, and `"List Your Academy"` form.
- [ ] Public `/matches/:id` checked logged-out: zero raw enums, zero scorer/broadcast controls visible, 4s/6s present, poster PNG downloads cleanly.
- [ ] Logged-out `/admin`, `/academy-portal`, `/organiser-portal`, `/dev/animations` cannot be misused.
- [ ] Verify child/minor privacy: zero phone numbers exposed on `/invite/:token`, public athlete pages, or downloaded posters.

**Block 2 (2 hrs) — Responsive + Theme + Speed QA**
- [ ] Screenshot check at **360px, 390px, 768px, 1440px** across: `/`, `/academies`, `/academies/:slug`, `/facilities`, `/tournaments`, `/news`, `/news/:slug`, `/scores`, `/login`, trial modal.
- [ ] Test **both Light & Dark themes** on every page above (no dark-only hardcoded cards like `FacilitiesPage`, no unreadable pale text).
- [ ] Test `MobileBottomNav` padding — bottom bar must not cover CTAs, inputs, or pagination.
- [ ] Check 4G load feel + Lighthouse mobile basics (compressed hero images, lazy avatars, zero console errors).

**Block 3 (1 hr) — WhatsApp Preview + Final Go/No-Go**
- [ ] Paste live URLs into WhatsApp to verify OG preview card: `/`, `/academies/:slug`, `/news/:slug`, `/tournaments/:slug`, `/matches/:id`.
- [ ] Confirm `npm run build` passes cleanly, Vercel deploy is green, sitemap (`/sitemap.xml`) & `robots.txt` return valid responses.
- [ ] Sign off submit checklist; log deferred items honestly in Week 1 backlog (never fake as live).

---

## 6. 1-Month App Publish Roadmap (After Web Submit)

| Week | Goal | Concrete Deliverables |
| :--- | :--- | :--- |
| **Week 1** | **Web Share Loop + Foundation** | Server/edge dynamic OG meta proxy (so WhatsApp shows *specific* match/article/academy posters), **TV/Ground big-screen mode** (`/scores?tv=1`), PWA install prompt *after* value (after poster download/invite accept), start **Kabaddi depth polish** + fix remaining cricket edge cases. |
| **Week 2** | **Offline Scoring + Live Celebrations** | Offline scoring event queue + conflict-free sync on reconnect (beats CricHeroes on ground 4G!); wire `useAnimations().play(...)` directly into live Cricket/Kabaddi/Football scorer buttons; record SIX/Wicket/Coin Toss fps proof on a real mid-range Android phone. |
| **Week 3** | **Role Homes + Habit Loops** | Build single-primary-action homes for Athlete, Scorer, Parent, Academy, Coach, Organiser; swap `AthletesPage` reaction pills to kit `<AvatarReactions>`; enable notifications (invite, toss, lineup, trial status, MVP, fixture change) with WhatsApp fallback; embeddable academy/news score widget. |
| **Week 4** | **Store Packaging & Launch Hardening** | Capacitor/TWA Android build (Push, Haptics, Share Sheet, Camera QR/poster), replace provisional `Giannis` avatar & confirm likeness rights, finalize **MVP bonus table** & **reward caps**, remove/rotate any test/demo accounts, Play Store listing + privacy policy URL (reusing web `/privacy`) + 360px/mid-range Android QA sign-off. |

---

## 7. Stand-Out KPIs (Track Loops, Not Vanity Counts)

| Loop | Metric to Track Weekly |
| :--- | :--- |
| **Growth Loop (Invite → Share)** | Invite accept rate (`>60%`, `<1 min`), posters downloaded/shared per completed match (`>1`), WhatsApp share → web page views |
| **Web Showcase & SEO** | Organic Google clicks on `area + sport` academy/turf/news pages, News → Free Trial click-through rate |
| **Revenue Funnel** | Free trial requests submitted, Academy response time, Trial → Enrolment conversion, Tournament hosting enquiries |
| **App Habit & Trust** | Weekly active scorers (D7/D30), match create → complete rate, celebration skip rate (`<30%` on major moments), 4G load (`<2.5s`) |

---

## 8. Owner Decisions Needed Right Now (Before Day 1 Ends)

1. **Footer & Legal Details:** Exact legal entity name, registered address, grievance/support email, phone/WhatsApp number, and refund terms (for `/privacy`, `/terms`, `/refund`, `/child-safety`, `/contact`).
2. **Payments Decision (30 Dec Update):** **No Razorpay for now** — replaced with a clean **Direct UPI Pay Option Flow** (`UpiPaymentModal`: QR + `upi://pay` deep link + UTR submission + honest *"Pending Verification"* status + WhatsApp proof button). `PAYMENTS_MODE=upi` supported in `apps/api/src/config/index.ts`.
3. **Clean Workspace Split:** **`apps/web`** (2-day public showcase submit) and **`apps/mobile`** (1-month Android/Play Store app workspace with `capacitor.config.ts`, `appConfig.ts`, `offlineQueue.ts`) now live separately while sharing `packages/shared` and `apps/api`.
3. **Nav & Bottom Bar:** Keep `Home, Scores, Create, Athletes, Profile` or switch mobile bottom nav to `Home, Scores, Book, News, Profile` for the web showcase submit?
4. **External News Credit Policy:** Exact credit line + link policy approved by News Ghuru & Amaze Times editors.
5. **Post-Submit Decisions:** MVP bonus multipliers, Auction/Fantasy/Win% public rollout, Reward economy (`scratch/spin`) caps, and star-icon likeness rights confirmation.
