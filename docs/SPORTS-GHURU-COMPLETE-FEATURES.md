# Sports Ghuru — Complete Features, Flows & Technical Reference

> **Generated from codebase:** `e:\Company Projects\SPORTS GHURU`  
> **Scope:** Full monorepo inventory (`apps/web`, `apps/api`, `packages/shared`) covering every page, role, portal, API module, database model, scoring engine, AI suite, animation system, and end-to-end user flow.

---

## Table of Contents
1. [Executive Overview & Tech Stack](#1-executive-overview--tech-stack)
2. [Platform Architecture & End-to-End Flows](#2-platform-architecture--end-to-end-flows)
3. [User Roles, Authentication & RBAC](#3-user-roles-authentication--rbac)
4. [Complete Frontend Route Map](#4-complete-frontend-route-map)
5. [Public Discovery, Media & Marketplace Features](#5-public-discovery-media--marketplace-features)
6. [Match Creation, Invites, Toss & 12-Sport Live Scoring](#6-match-creation-invites-toss--12-sport-live-scoring)
7. [Athletes, Verified Passport, Leaderboards & Comparison](#7-athletes-verified-passport-leaderboards--comparison)
8. [Tournaments, Organiser OS & Live Auctions](#8-tournaments-organiser-os--live-auctions)
9. [Academy OS, Coach OS & Trial Booking Funnel](#9-academy-os-coach-os--trial-booking-funnel)
10. [Sports Ghuru AI Suite (Phases A–E)](#10-sports-ghuru-ai-suite-phases-ae)
11. [Animation, Celebration, Clocks, Avatars & Poster Engine](#11-animation-celebration-clocks-avatars--poster-engine)
12. [Admin Command Center & Governance Portal](#12-admin-command-center--governance-portal)
13. [Complete REST API Module Map](#13-complete-rest-api-module-map)
14. [Database Schema Inventory (81 Prisma Models)](#14-database-schema-inventory-81-prisma-models)
15. [Shared Packages & Domain Engines](#15-shared-packages--domain-engines)
16. [Theme, Branding, Mobile UX, PWA, SEO & Security](#16-theme-branding-mobile-ux-pwa-seo--security)
17. [Honest Pre-Launch Status & Pending Owner Items](#17-honest-pre-launch-status--pending-owner-items)

---

## 1. Executive Overview & Tech Stack

**Sports Ghuru** is a Chennai-first, Tamil Nadu-focused **multi-sport live scoring, athlete passport, academy management, coaching, tournament OS, editorial media, and AI platform** supporting **English, Tamil (தமிழ்), and Tanglish**.

| Layer | Technology / Structure |
| :--- | :--- |
| **Monorepo** | npm workspaces: `apps/web`, `apps/api`, `packages/shared` |
| **Frontend (`apps/web`)** | React 18, TypeScript, Vite 5, React Router, TanStack Query v5, Tailwind CSS, route-level code splitting, Recharts, QR code support |
| **Backend (`apps/api`)** | Node.js, Express, TypeScript, Prisma ORM, Zod validation, Helmet, CORS/Origin checks, rate limiting, compression, cookie-parser |
| **Database** | PostgreSQL (Neon serverless pooled connection), **81 Prisma models** |
| **Shared (`packages/shared`)** | Shared TypeScript types, Zod schemas, constants, commentary/MVP/invite/series/cricket-display/poster-guard/sport-config engines |
| **Payments** | Razorpay integration (`apps/web/src/lib/razorpay.ts`) for academy subscriptions, invoices, and tournament entry fees |
| **Realtime** | SSE/streaming endpoints for live matches (`/matches/:id/stream`) and tournaments (`/tournament-os/:tournamentId/stream`), plus Live Score Ticker |
| **PWA & Offline** | `manifest.webmanifest`, `sw.js`, `robots.txt`, responsive bottom-nav & safe-area mobile layout |
| **Sports Covered** | **12 full rule engines:** Cricket, Football, Basketball, Volleyball, Kabaddi, Badminton, Tennis, Table Tennis, Hockey, Athletics, Swimming, Chess |

---

## 2. Platform Architecture & End-to-End Flows

```mermaid
flowchart TD
    Visitor["Public Visitor / Fan"] --> Home["Home, Live Ticker & Scores"]
    Visitor --> Discover["Academies, Coaches, Courses, Officials, Facilities, Camps, Events, News"]
    Visitor --> Watch["Live Match Scoreboard & OBS Broadcast Overlay"]
    Visitor --> AthletePub["Public Athlete Passports & Leaderboards"]

    Auth["Auth (/login, /register, /dashboard)"] --> RoleRouter{"Role Redirect"}
    RoleRouter -->|ATHLETE / PARENT| AthleteDash["Athlete Dashboard (/athletes/me)"]
    RoleRouter -->|ACADEMY_OWNER / STAFF| AcademyOS["Academy Portal (/academy-portal)"]
    RoleRouter -->|COACH| CoachOS["Coach Portal (/coach-portal)"]
    RoleRouter -->|TOURNAMENT_ORGANISER| OrgOS["Organiser Portal (/organiser-portal)"]
    RoleRouter -->|SCORER| ScorerHub["Scorer Console & Marketplace (/scorer)"]
    RoleRouter -->|SUPER_ADMIN / SPORTS_ADMIN / EDITOR| AdminOS["Admin Console (/admin)"]

    AthleteDash --> MatchFlow["7-Step Match Creation -> Invites -> Toss -> Live Scoring"]
    OrgOS --> TournFlow["Tournament Wizard -> Teams -> Rules -> Draw/Fixtures -> Live Scoring -> Finals & Certificates"]
    OrgOS --> AuctionFlow["Live Auction Board (/tournaments/:slug/auction)"]

    MatchFlow --> Engine["12-Sport Rule Engines + Server Clocks + Corrections/Undo"]
    Engine --> Stats["Player/Team Stats -> Leaderboards -> Athlete Passports"]
    Engine --> Anim["Animation Engine (136 Registry + Kit Overlay + 3-Size Posters)"]
    Engine --> AI["AI Suite (Commentary, Match Assistant, Reports, Genius Planners, Predictor)"]
```

### Core Platform Journeys
1. **Free Trial Booking Funnel (Parent/Athlete → Academy):**
   Search Academies (`/academies`) → Academy Detail (`/academies/:slug`) → Book 100% Free Trial (`TrialRequestModal`) → Academy reviews in `/academy-portal` → Status updates (`TrialAudit` log) → Enrolment recorded → Student moves into Batch & Attendance + Invoice tracking.
2. **Match Creation to Verified Result:**
   Create Team / Squad → 7-Step Match Wizard (`/matches/new`) → Invite players via link/token (`/invite/:token`) → Lineup Confirmation → Server-Authoritative Coin Toss (`POST /matches/:id/toss/flip`) → Live Scorer Console (`/matches/:id/score`) → Real-time Scoreboard (`/matches/:id`) & OBS Broadcast (`/matches/:id/broadcast`) → Undo / Corrections / Dispute Report → Official Verification (`POST /matches/:id/verify`) → Career stats & leaderboards updated → Finale, MVP & Downloadable Posters.
3. **Tournament End-to-End Lifecycle:**
   Create Draft/Tournament → Configure Sport, Format, Stages & Rules (including Notice extraction/approval) → Team Registrations + Entry-Fee Payment + Receipt + QR Check-in → Add Venues, Officials & Scorers → Generate Draw / Fixtures & Schedule → Launch Live Scoring per Fixture → Advance Rounds / Shorten Stage / Re-entry → Standings, Player Tournament Stats & MVP → Gallery Moderation & WhatsApp Captain Broadcasts → Complete Tournament → Printable/Verifiable Certificates (`/tournaments/:slug/certificate/:registrationId`).
4. **Admin Governance & Editorial Flow:**
   Role-scoped login (`/admin`) → Command Center & Growth/Trust KPIs → Verification Queues (Academies, Coaches, Officials, Scorers, Athlete Claims, Match Disputes, Content Reports) → News CMS (`Draft → Review → Published`, Tamil approval, Revisions, Restore, Bulk actions) → Homepage Curation (Sections, Banners, Ticker, Featured order, Master Data) → Settings, Feature Flags, Animation Kill-switch, Maintenance Mode, Broadcasts, RBAC Matrix, Audit Logs & Data Exports.

---

## 3. User Roles, Authentication & RBAC

### Authentication Endpoints (`/api/v1/auth`)
- `POST /register` — public signup (rate-limited via `authLimiter`; respects `featureFlags.registrations` and `registration.allowedRoles`)
- `POST /login` — standard login (IP + account rate limiters: `authLimiter` + `authAccountLimiter`)
- `POST /admin-login` — dedicated admin sign-in (IP + account rate limiters)
- `POST /logout` — clears session cookie
- `GET /me` — returns authenticated user profile

### Security Middleware
- HTTP-only signed cookies (`cookie-parser` with `config.cookieSecret`) + Bearer JWT support
- Global `authenticate` middleware attaches optional user context; `requireAuth` and `requireRoles(...)` enforce protected access
- `requireAcademyOwnerOrStaff` scopes academy-specific mutations/reads
- Origin/CSRF defence-in-depth rejects mutating requests (`POST/PUT/PATCH/DELETE`) from disallowed `Origin` headers
- Strict CSP (`default-src 'none'`, `frame-ancestors 'none'`) on JSON API origin, HSTS in production, `X-Request-Id` correlation header, bounded payloads (`1mb` JSON, `64kb` form)

### Supported Roles & Dashboard Redirect (`/dashboard`)
| Role | Default Portal | Key Capabilities |
| :--- | :--- | :--- |
| `ATHLETE` | `/athletes/me` | Passport, 3D avatar, stats, goals, team/match participation, discovery opt-in, course enrolment |
| `PARENT` | `/athletes/me` | Free trial bookings, guardian minor privacy controls, talent discovery consent |
| `ACADEMY_OWNER` | `/academy-portal` | Academy listing, trials, branches, batches, students, attendance, invoices, ROI, subscriptions, courses |
| `ACADEMY_STAFF` | `/academy-portal` | Staff-scoped academy operations (trials, batches, attendance) |
| `COACH` | `/coach-portal` | Coach profile, athlete links/invitations, training plans, assessments, bookings, courses, scouting, CRM |
| `TEAM_MANAGER` | `/matches` | Team creation, rosters, player lookups, match setup |
| `SCORER` | `/scorer` | Assigned matches, live scoring consoles, scorer marketplace listing, bookings & earnings |
| `OFFICIAL` | `/officials` | Official directory profile, match verification queue, dispute resolution |
| `TOURNAMENT_ORGANISER` | `/organiser-portal` | Full Tournament OS, auctions, broadcasts, certificates, venues/scorers/rules/fixtures |
| `EDITOR` | `/admin` (CMS) | Articles / News CMS and Media Library only |
| `MODERATOR` | `/admin` (Queues) | Command Center, Growth & Trust, verification queues, academy/coach/official/scorer decisions, claims & reports |
| `VIEWER` | `/admin` (Read) | Read-only access to unified entity tables & details |
| `SPORTS_ADMIN` | `/admin` | Full operational admin console |
| `SUPER_ADMIN` | `/admin` | Full platform control including RBAC matrix, settings, kill-switches, audit logs, exports |

---

## 4. Complete Frontend Route Map

Every route registered in `apps/web/src/App.tsx` (all pages are lazy-loaded via `React.lazy` + `Suspense`):

### Public & Discovery
| Route | Page / Component | Purpose |
| :--- | :--- | :--- |
| `/` | `HomePage` | Curated homepage with banners, live ticker, featured entities, sports sections |
| `/news` | `NewsListPage` | Sports news feed (EN + Tamil) |
| `/news/:slug` | `NewsDetailPage` | Article detail with SEO & slug redirect handling |
| `/scores` | `LiveScoreCenterPage` | Multi-sport live scores, recent results & fixtures |
| `/events` | `SportsEventsPage` | Upcoming trials, competitions & sports events |
| `/academies` | `AcademiesSearchPage` | Filterable academy directory (sport, locality, verified, featured) |
| `/academies/:slug` | `AcademyDetailPage` | Coaches, facilities, locations, fees, free trial booking CTA |
| `/coaches` | `CoachesPage` | Certified NIS/BWF/BCCI coach directory |
| `/courses` | `CoursesPage` | Structured sports training courses catalog |
| `/courses/:id` | `CourseDetailPage` | Course syllabus, schedule & enrolment |
| `/officials` | `OfficialsPage` | Registered umpires, referees & scorers directory |
| `/facilities` | `FacilitiesPage` | Turfs, courts & nets discovery/booking |
| `/camps` | `CampsPage` | Youth holiday sports camps |
| `/scorers` & `/scorer` | `ScorersPage` | Scorer marketplace listings, bookings, ratings & earnings |

### Athletes & Leaderboards
| Route | Page / Component | Purpose |
| :--- | :--- | :--- |
| `/athletes` | `AthletesPage` | Public verified athlete directory |
| `/athletes/me` & `/athlete-portal` | `AthleteDashboardPage` | Personal Athlete Passport, 3D avatar picker, AI Bio, AI Intelligence, discovery consent |
| `/athletes/compare` | `PlayerComparisonPage` | Side-by-side verified stat comparison |
| `/athletes/:slug` | `AthleteProfilePage` | Public Athlete Passport, DNA radar, tabs, trading card, PNG export, claim/report |
| `/leaderboards` | `LeaderboardsPage` | Multi-sport official athlete leaderboards |
| `/team-leaderboard` | `TeamLeaderboardPage` | Transparent team ranking table (Win = 3, Draw = 1) |
| `/detailed-leaderboards` | `DetailedLeaderboardsPage` | Deep Cricket & Kabaddi leaderboards by format, ball type, region & season |

### Matches, Teams, Series & Scoring
| Route | Page / Component | Purpose |
| :--- | :--- | :--- |
| `/matches` | `MatchesHubPage` | Match hub, filters, create team/match entry points |
| `/matches/new` | `NewMatchPage` | Full-page 7-step Match Creation Studio |
| `/series` | `SeriesPlannerPage` | Multi-match series planner, stats aggregator & Player of the Series (printable) |
| `/invite/:token` | `InviteAcceptPage` | Public single-purpose invite accept/decline/report-spam page (phones never leaked) |
| `/teams/:id` | `TeamDashboardPage` | Team roster, kits, fixtures & match history |
| `/matches/:id` | `MatchScoreboardPage` | Live public scorecard, commentary, analytics, highlights, MVP, posters |
| `/matches/:id/score` | `LiveScorerConsolePage` | Full-screen mobile-first live scorer console (hides ticker/footer) |
| `/matches/:id/broadcast` | `BroadcastOverlayPage` | Chromeless transparent OBS browser-source overlay (no nav/ticker/footer) |

### Tournaments, Portals & Governance
| Route | Page / Component | Purpose |
| :--- | :--- | :--- |
| `/tournaments` | `TournamentsPage` | Tournament directory (controlled by `featureFlags.tournaments`) |
| `/tournaments/:slug` | `TournamentDetailPage` | Overview, rules, teams, draw/fixtures, standings, stats, gallery |
| `/tournaments/:slug/auction` | `AuctionBoardPage` | Live player auction board, purses, bids, sold/pass status |
| `/tournaments/:slug/certificate/:registrationId` | `CertificatePage` | Printable/verifiable participant or winner certificate |
| `/organiser-portal` | `OrganiserPortalPage` | Full Tournament OS management portal |
| `/list-your-academy` | `AcademyRegistrationWizard` | Public onboarding wizard for new academies |
| `/academy-portal` | `AcademyPortal` | Academy management OS (trials, batches, students, attendance, invoices, subscriptions) |
| `/coach-portal` | `CoachPortalPage` | Coach OS (athletes, training plans, assessments, bookings, courses, scouting, CRM) |
| `/notifications` | `NotificationsPage` | In-app notification inbox & mark-read controls |
| `/login` | `LoginPage` | Sign in |
| `/register` | `RegisterPage` | Account creation (controlled by `featureFlags.registrations`) |
| `/dashboard` | `RoleDashboardRedirect` | Smart role-based redirect |
| `/admin` & `/admin/*` | `AdminPortal` | Full Admin Command Center (dedicated dark shell) |

### Animation Gallery & Demo
| Route | Page / Component | Purpose |
| :--- | :--- | :--- |
| `/dev/animations` | `AnimationsGalleryPage` | Official `animation-code-kit` gallery: all 136 entries, 7 clocks, Top 10, Avatar Reactions |
| `/demo/celebration` | `CelebrationDemoPage` | Legacy prototype interactive hub showcase |

---

## 5. Public Discovery, Media & Marketplace Features

- **Live Score Ticker (`LiveScoreTicker`):** Persistent top ticker across public pages (hidden on scorer & OBS broadcast routes), configurable from Admin Curation.
- **Navigation & Mobile UX:** Top `Navbar` featuring the official Diamond Spark **Ghuru Eye** logo (`GhuruEyeLogo.tsx`), global theme toggle (`Light / Dark / System`), and `CreateActionSheet` (dropdown on desktop, bottom sheet on mobile) with 6 quick launches: *Create Match, Create Team, Host Tournament, Register Athlete, List Academy, Create Training Course*.
- **News & Bilingual Editorial:** English + Tamil articles, featured ordering, slug redirects (`NewsSlugRedirect`), revision history, media library links.
- **Academies Directory:** Verified/featured badges, multi-location support (`AcademyLocation`), listed coaches (`AcademyCoach`), fee structure, and guest/authenticated 100% free trial requests.
- **Coaches Directory:** Verified coach profiles with NIS/BWF/BCCI credentials, specializations, ratings & bookings.
- **Training Courses (`CoursesPage`):** Catalog of structured courses created by academies/coaches/admins; enrolment, progress tracking, attendance marking & payment recording.
- **Match Officials (`OfficialsPage`):** Filterable directory by sport, city, role (`UMPIRE`, `REFEREE`, etc.), and verified flag; self-service official profile (`/officials/me`).
- **Turfs & Facilities (`FacilitiesPage`) + Holiday Camps (`CampsPage`) + Events (`SportsEventsPage`):** Chennai sports venues, seasonal youth camps, and open competitions/selection trials.
- **Scorer Marketplace (`ScorersPage`):** Scorers publish availability & rates (`ScorerListing`), organisers book scorers (`ScorerBooking`), track earnings (`/my-earnings`), and post verified ratings (`ScorerRating`).
- **Dynamic Maintenance Mode & Feature Flags:** Driven live from `/api/v1/curation` (`maintenance.enabled`, `featureFlags.tournaments`, `featureFlags.registrations`, etc.).

---

## 6. Match Creation, Invites, Toss & 12-Sport Live Scoring

### 6.1 7-Step Match Creation Wizard (`CreateMatchStudioModal` / `/matches/new`)
1. **Sport** — Select from supported sports with format presets (e.g., Cricket `T10/T20/ODI/TEST/CUSTOM`, Football `11v11/9v9/7v7/5v5 Futsal`, Basketball `5v5 FIBA/5v5 NBA/3x3 Streetball`, Volleyball `6v6/4v4/2v2`, Kabaddi `7v7/U-70kg/Open`, Badminton & Tennis `Singles/Doubles/Mixed`).
2. **Details** — Date, venue, locality, match title, optional tournament link.
3. **Teams** — Select existing teams or create a new team inline (`CreateTeamStudioModal`) with kit colors, logos & squad builder.
4. **Lineups** — Pick starters vs substitutes with live validation:
   - Exact required starter count per sport/format
   - Captain required (Vice-Captain required under `OFFICIAL` rule profile when starters ≥ 5)
   - Wicketkeeper required for Cricket; Goalkeeper required for Football
   - Inline **Invite Player** flow (`InvitePlayerSheet` + `LineupInvitePanel`)
5. **Config** — Custom overs / bowler max-overs recommendation (`recommendMaxOversPerBowler`, `validateCustomOvers`), rule profile (`CASUAL` vs `OFFICIAL`), sport-specific duration/point defaults.
6. **Officials** — Assign umpires/referees/scorers and scorer access permissions.
7. **Review & Toss** — Pre-match summary, save as scheduled or launch **Coin Toss Ceremony** (`TossAnimationStudio`) and start live scoring.

### 6.2 Player & Team Invites (`/api/v1/invites`, `/invite/:token`)
- Organisers/captains create invites, list status, resend, remind all pending, or revoke.
- Public token landing page supports **Accept**, **Decline**, and **Report Spam**.
- **Privacy Guarantee:** Public token endpoints never expose phone numbers; authenticated player lookup (`/matches/players/lookup`) blocks 1-char prefix scans, requires exact phone match, and masks numbers.

### 6.3 Server-Authoritative Coin Toss
- `POST /api/v1/matches/:id/toss/flip` uses Node `crypto.randomBytes` (CSPRNG) for tamper-proof toss outcomes (`HEADS/TAILS`).
- Pre-first-ball correction requires reason and writes an `AuditLog` entry.
- `POST /api/v1/matches/:id/toss` records winner's decision (`bat`/`bowl` or side choice).
- Offline/pre-creation previews honestly label proof codes as `OFFLINE-PENDING`, `GRND-PENDING`, or `PREVIEW-ONLY`.

### 6.4 All 12 Rule-Driven Scoring Engines (`apps/api/src/modules/scoring/engine/`)
Every sport has a dedicated backend rule engine (`SportRuleEngine` registered in `registry.ts`), lifecycle validator (`lifecycle.ts`), unit test suite, dedicated frontend **Scorer Console**, and tailored **Scorecard View**:

| # | Sport | Engine | Frontend Console & Scorecard | Officials Panel |
| :-: | :--- | :--- | :--- | :---: |
| 1 | **Cricket** | `cricket.engine.ts` | `CricketScorerConsole` + `CricketScorecardView` | `CricketOfficialsPanel` |
| 2 | **Football** | `football.engine.ts` | `FootballScorerConsole` + `FootballScorecardView` | `FootballOfficialsPanel` |
| 3 | **Basketball** | `basketball.engine.ts` | `BasketballScorerConsole` + `BasketballScorecardView` | `BasketballOfficialsPanel` |
| 4 | **Volleyball** | `volleyball.engine.ts` | `VolleyballScorerConsole` + `VolleyballScorecardView` | `VolleyballOfficialsPanel` |
| 5 | **Kabaddi** | `kabaddi.engine.ts` | `KabaddiScorerConsole` + `KabaddiScorecardView` | `KabaddiOfficialsPanel` |
| 6 | **Badminton** | `badminton.engine.ts` | `BadmintonScorerConsole` + `RacketScorecardView` | `BadmintonOfficialsPanel` |
| 7 | **Tennis** | `tennis.engine.ts` | `TennisScorerConsole` + `RacketScorecardView` | `TennisOfficialsPanel` |
| 8 | **Table Tennis** | `tabletennis.engine.ts` | `TableTennisScorerConsole` + `RacketScorecardView` | `TableTennisOfficialsPanel` |
| 9 | **Hockey** | `hockey.engine.ts` | `HockeyScorerConsole` + `HockeyScorecardView` | `HockeyOfficialsPanel` |
| 10 | **Athletics** | `athletics.engine.ts` | `AthleticsScorerConsole` + `AthleticsScorecardView` | — |
| 11 | **Swimming** | `swimming.engine.ts` | `SwimmingScorerConsole` + `SwimmingScorecardView` | — |
| 12 | **Chess** | `chess.engine.ts` | `ChessScorerConsole` + `ChessScorecardView` | — |

### 6.5 Scoring Integrity, Live Operations & Extras
- **Server-Synced Clocks (`clock.service.ts`, `ServerClockBanner`):** `GET/POST /matches/:id/clocks` — single authoritative clock header (e.g., Kabaddi raid clock deduplicated to one banner).
- **Undo & Audited Corrections:** `POST /matches/:id/events/undo`, `POST /matches/:id/events/correct` (persisted in `MatchCorrection`), `PATCH /matches/:id/overs`.
- **Scorer Access & Handover:** `PATCH /matches/:id/scorers`, `POST /matches/:id/handover` (seamless mid-match scorer transfer).
- **Highlights, Commentary & Support:** `GET /matches/:id/highlights`, `PATCH /matches/:id/highlight-video`, `PATCH /matches/:id/events/:eventId/commentary`, `POST /matches/:id/support-issue`.
- **Disputes & Official Verification:** `POST /matches/:id/reports`, `PATCH /matches/reports/:reportId/resolve`, `GET /matches/verification/queue`, `POST /matches/:id/verify`.
- **OBS Broadcast Overlay (`/matches/:id/broadcast`):** Transparent chromeless browser-source for live streams.
- **Series Planner (`/series`):** Multi-match series tracker (local persistence linked to live matches), aggregate stats, Player of the Series calculation, and print view.

---

## 7. Athletes, Verified Passport, Leaderboards & Comparison

- **Athlete Dashboard (`/athletes/me`):**
  - Upsert personal profile & multi-sport profiles (`AthleteSportProfile`)
  - **Choose Your Icon (`ChooseYourIconModal`):** Pick from **102 local 3D star portraits** (`/public/avatars/*.jpg`), or upload/link photo (no generic stadium/venue photo face fallbacks)
  - Card & profile visual themes (e.g., Emerald Striker, Yellow Army Gold, Royal Crimson, Blue Tigers, Veera Magal)
  - Career entries (`AthleteCareerEntry`), achievements (`AthleteAchievement`), media moments (`AthleteMedia`), and goals (`AthleteGoal`)
  - Self-service verification request (`POST /athletes/me/verification-request`)
  - **AI Bio Draft (EN + தமிழ்)** with explicit owner approval
  - **Athlete Intelligence AI** Q&A (EN / தமிழ் / Tanglish)
  - **Talent Discovery Opt-In & Guardian Consent** for minors (`isMinor`, `isPublic`, `guardianUserId`)
  - **Career Pathways** report (`PathwayReportCard`)
- **Public Athlete Passport (`/athletes/:slug`):**
  - Verified badges (`IDENTITY VERIFIED`, `VERIFIED OFFICIAL RECORDS`), tabs (Overview, Sports, Career, Match History, Tournament History, Achievements, Performance Trends, Training), Player DNA Radar chart
  - Trading Card (`AthleteTradingCard`), WhatsApp/native Share, Copy Link, QR Pass modal
  - **Full-Canvas `1080×1350` Passport PNG Export:** Diamond Spark header, speed rays, hero avatar (`370px`, `r=185`), `"3D ICON"` badge **only** when backed by a real library icon (`isLibraryIcon === true`), `2×2` stats grid, footer — zero empty navy band
  - **Claim / Report Profile** (`POST /athletes/:id/claim-or-report`, rate-limited)
- **QR Passport Scanner (`QrPassportScannerModal`):** Resolves athlete passport codes via `GET /athletes/scan/:code`.
- **Leaderboards:**
  - `/leaderboards` — official multi-sport athlete rankings
  - `/team-leaderboard` — transparent team points (`Win 3, Draw 1`)
  - `/detailed-leaderboards` — Cricket batting/bowling/fielding & Kabaddi raid points, Super 10s, High 5s filtered by format, ball type, region & season
- **Player Comparison (`/athletes/compare`):** Side-by-side verified stat comparison.

---

## 8. Tournaments, Organiser OS & Live Auctions

### 8.1 Public Tournament Experience
- `/tournaments` — searchable list of upcoming/live/completed tournaments
- `/tournaments/:slug` — Overview, Road-to-Finale Bracket (`RoadToFinaleBracket`), Standings, Fixtures, Teams, Rules (with captain acknowledgement `POST /:tournamentId/rules/ack`), Stats (`TournamentStatsPanel`), and Gallery Memories (`TournamentCelebrationAndMemories`)
- **Entry Fee Payments & QR Check-In:** Razorpay order creation (`entry-fee/order`), verification (`entry-fee/verify`), receipt download (`entry-fee/receipt`), and QR token check-in (`check-in`)
- **Verifiable Certificates:** `/tournaments/:slug/certificate/:registrationId` + public verification endpoint (`GET /tournaments/certificates/verify`)

### 8.2 Organiser Portal (`/organiser-portal` & `/api/v1/tournament-os`)
Strict ownership guard ensures only the tournament creator or platform admin manages each tournament:
- **Creation Wizard (`TournamentCreationWizard`):** Save drafts or publish live; sponsors management (`PATCH /:id/sponsors`)
- **Format Builder (`TournamentFormatBuilderStep`):** Configure stages (`TournamentStage`), auto-generate format & draw (`format/generate`), shorten stage lengths (`stages/shorten`)
- **Rules & Notice Extraction (`TournamentRulesStep`):** Save structured rules, extract rules from notice text (`rules/extract-notice`), approve extracted rules (`rules/approve-notice`), track captain acknowledgements (`rules-ack`)
- **Teams & Squads (`TournamentTeamsPanel`):** Add/edit/remove teams, manage squads, approve re-entry (`re-entry`)
- **Venues, Officials & Scorers (`TournamentScorersPanel`):** Manage venues (`TournamentVenue`), officials (`TournamentOfficial`), search/assign/revoke scorers (`TournamentScorer`), and view scorer's assigned matches (`my/assigned-matches`)
- **Fixtures & Progression:** Generate fixtures, swap teams, schedule times/venues, launch live scoring match for any fixture (`launch-match`), advance rounds (`advance-round`), confirm/override fixture MVP (`fixtures/:fixtureId/mvp`)
- **Stats, Media & Broadcasts:** Rebuild tournament stats (`stats/rebuild`), moderate/delete gallery photos & videos (`media/:mediaId/moderate`), view audit logs (`audit-logs`), WhatsApp broadcasts to captains with templates & opt-in tracking (`broadcasts`, `broadcasts/opt-in`), and mark tournament complete (`complete`)
- **Creative Studios:** `TournamentLogoStudio`, `TournamentPosterStudio`, `OrganiserPowerPackPanel`

### 8.3 Live Auction Board (`/tournaments/:slug/auction` & `/api/v1/tournaments/:id/auction`)
- Create auction per tournament, manage auction status (`PATCH /:id/auction`)
- Add franchise/auction teams (`AuctionTeam`) with budget purses
- Add players (`AuctionPlayer`) with base prices
- Mark players **SOLD** or **PASSED** (`AuctionBid` history persisted)
- Real-time board view for live league draft/auction days

---

## 9. Academy OS, Coach OS & Trial Booking Funnel

### 9.1 Academy OS (`/academy-portal`, `/list-your-academy`, `/api/v1/academy-os`)
- **Onboarding Wizard (`AcademyRegistrationWizard`):** Public academy registration with verification review workflow
- **Trial Management (`/api/v1/trials`):** View trial requests, stats, update status (`TrialAudit` trail), record enrolment
- **Subscriptions & Billing (`/api/v1/subscriptions`):** View plans, Razorpay checkout & verification, subscription status, invoices
- **Operations Modules (`academy-os`):**
  - Overview & ROI dashboard (`overview`, `roi`)
  - Multi-branch management (`AcademyBranch`)
  - Batch scheduling (`AcademyBatch`)
  - Student roster & lifecycle (`AcademyStudent`)
  - Daily attendance marking & history (`AcademyAttendance`)
  - Fee invoices & payment recording (`AcademyInvoice`)

### 9.2 Coach OS (`/coach-portal`, `/api/v1/coach-os`)
- **Profile & Overview:** Coach credentials, specializations, availability
- **Athlete Links:** Invite athletes (`CoachAthleteLink`), athlete inbox (`my-invitations`), accept/decline response
- **Training Plans & Assignments:** Create structured training plans (`TrainingPlan`), assign to athletes (`TrainingPlanAssignment`), track completion status
- **Assessments (`CoachAssessment`):** Record player skill evaluations
- **Session Bookings (`CoachBooking`):** Create & update 1-on-1 or group booking statuses
- **Pro Coaching Tools (`CoachToolsProPanel`):**
  - Squad Builder Suggestion (`squad-suggestion`)
  - Opposition Scouting (`scouting`)
  - Parent Progress Report generator (`parent-report`)
  - Trial Pipeline CRM (`trial-pipeline`, stage updates)

---

## 10. Sports Ghuru AI Suite (Phases A–E)

All AI endpoints live under `/api/v1/ai-studio` with unified gateway, **EN / தமிழ் / Tanglish** language normalization, admin usage tracking (`GET /usage?days=7`), and human-in-the-loop approval workflows (AI proposes, human approves):

| Module / Service | Endpoint(s) | Function & Safety Guard |
| :--- | :--- | :--- |
| **AI Logo Studio** (`ai-studio.service.ts`) | `POST /logos/generate`, `POST /logos/apply` | Generates logo options by sport/colors/style/locality (EN/TA); applies SVG assets to `TOURNAMENT`, `TEAM`, `ATHLETE`, or `ACADEMY`; stored in `AiLogoAsset` with admin moderation |
| **Brand Kit** | `GET/PUT /brand-kit` | Per-owner `ORGANISER` or `ACADEMY` brand name, logo, colors & sponsor logo (`BrandKit`) |
| **Match Narrative & Story Draft** (`match-narrative.service.ts`) | `GET /matches/:matchId/narrative`, `PATCH /matches/:matchId/events/:eventId/commentary`, `POST /matches/:matchId/story-draft` | Auto-generated match recap, editable EN/TA ball commentary, one-click submission to Editorial CMS as draft article |
| **Athlete Passport AI** (`athlete-passport.service.ts`) | `GET /athletes/:id/milestones`, `GET /athletes/:slug/passport`, `POST /athletes/:id/bio-draft`, `POST /athletes/:id/bio-approve`, `PATCH /athletes/:id/guardian-privacy` | Public-safe passport projection, milestone detection, EN/TA AI bio drafting with explicit approval, guardian minor privacy controls |
| **Match Assistant (Phase A)** (`match-assistant.service.ts`) | `POST /match-assistant/explain`, `GET /match-assistant/:matchId/inspect`, `GET /match-assistant/:matchId/commentary` | Explains sport rule violations in plain EN/TA/Tanglish, inspects match anomalies, generates Tanglish commentary |
| **Tournament Reporter (Phase A)** (`tournament-reporter.service.ts`) | `POST /tournament-reporter/:tournamentId/draft`, `POST /tournament-reporter/:tournamentId/submit` | Drafts tournament wrap-up stories (EN/TA) and submits directly to Editorial CMS for review |
| **Tournament Genius (Phase B)** (`tournament-genius.service.ts`) | `POST /tournament-genius/propose`, `POST /tournament-genius/:tournamentId/approve` | Proposes optimal format (`KNOCKOUT`, `LEAGUE`, `GROUP_PLUS_KNOCKOUT`), rest gaps, venues & full fixture schedule; persists only upon organiser approval |
| **Admin Intelligence (Phase B)** (`admin-intelligence.service.ts`) | `POST /admin-intelligence/ask` | Admin-only natural language analytics Q&A over live platform data |
| **Athlete Intelligence (Phase C)** (`athlete-intelligence.service.ts`) | `POST /athlete-intelligence/:athleteId/ask` | Answers "Why did my performance improve or decline?" from real athlete match history |
| **Coach Genius (Phase C)** (`coach-genius.service.ts`) | `POST /coach-genius/team-selector`, `POST /coach-genius/training-plan/propose`, `POST /coach-genius/training-plan/approve` | Data-backed XI/squad proposal and multi-week drill training plan generator with coach approval |
| **Talent Discovery (Phase D)** (`talent-discovery.service.ts`) | `PATCH /talent-discovery/:athleteId/opt-in`, `POST /talent-discovery/search`, `POST /talent-discovery/:athleteId/contact-request` | Consent-gated discovery (requires guardian consent for minors), filtered scout search, audited contact requests |
| **Career Advisor (Phase D)** (`career-advisor.service.ts`) | `POST /career-advisor/pathways` | Sport-specific career pathway guidance adjusted for minor vs senior athletes |
| **Match Predictor (Phase E)** (`match-predictor.service.ts`) | `GET /match-predictor/:matchId` | Threshold-gated match outcome predictor (only emits win% when data thresholds are met) |

---

## 11. Animation, Celebration, Clocks, Avatars & Poster Engine

### 11.1 Exact 136-Entry Registry (`apps/web/src/animations/`)
Verified by CI schema test (`registry-rescue-phase1.test.ts` — 4/4 passing):

| Category | Exact Count | Notes |
| :--- | :---: | :--- |
| `core.cricket` | **5** | Six, Four, Wicket, Fifty, Coin Toss Ceremony |
| `sport.moment` | **33** | 11 other sports × 3 signature moments each |
| `after.match` | **3** | Match Win, MVP Reveal, Scorecard Poster |
| `signature` | **74** | `Cricket 18`, `Kabaddi 9`, `Football 9`, `Racket 9`, `Court 10`, `Speed 5`, `Chess 3`, `Fans 11` |
| `clock` | **7** | Kabaddi Raid 30s, Football, Athletics, Basketball 24/14, Chess, Cricket Chase + DRS 15s, Serve 25s |
| `attention` | **10** | Walkout, WhatsApp Status, Birthday Wish, Jersey Reveal, Auction Hammer, Last Ball Thriller, Scratch Card, Spin Wheel, Fan Cam Meter, Derby Day |
| `profile.avatar` | **4** | Profile Visit, Wave, Celebrate, Power Up |
| **Total** | **136** | Zero duplicate IDs; every entry carries EN+TA labels, beats, hero object, colors, priority, queue policy, skip `<300ms`, reduced-motion variant, haptics & sound flags |

### 11.2 Zero-Dependency `animation-code-kit` (`apps/web/src/animations/kit/`)
Integrated into `App.tsx` (`<AnimationProvider>` + `animations.css`) and mounted interactively at `/dev/animations`:
- `AnimationProvider.tsx` — Queue, priority, cooldown, skip-on-tap, localStorage settings (`sg-animation-settings`), sound (default OFF), haptics, reduced-motion respect
- `CelebrationOverlay.tsx` — Full-screen takeover overlay (anticipation → impact slam → hero → count-up → confetti → share)
- `heroes.tsx` — Real domain-object SVG hero animations (cricket ball with seam, stumps, trophies, sport objects)
- `clocks.tsx` — 7 reusable sport clocks (`KabaddiRaidClock`, `FootballClock`, `AthleticsClock`, `BasketballShotClock`, `ChessClock`, `CricketChaseClock`, `ServeClock`)
- `attention.tsx` — All 10 engagement widgets (`WalkoutEntrance`, `WhatsAppStatusMaker`, `BirthdayWish`, `JerseyReveal`, `AuctionHammer`, `LastBallThriller`, `ScratchCard`, `SpinWheel`, `FanCamMeter`, `DerbyDay`)
- `avatar.tsx` — `ChooseYourIcon`, `AvatarReactions` (`Wave`, `Celebrate`, `Power Up`), `ProfileVisitHero`
- `CoinToss.tsx` — Standalone 3D coin flip ceremony (your live app keeps the server-authoritative CSPRNG API in `TossAnimationStudio.tsx`)
- `poster.ts` — Full-canvas poster renderer (`portrait 1080×1350`, `square 1080×1080`, `story 1080×1920`)
- `DevAnimationsGallery.tsx` — Searchable/filterable gallery of all 136 entries with Play triggers

### 11.3 Legacy Hub Components & Rescue Safeguards
- **`apps/web/src/components/animation/`:** `CelebrationStage`, `AfterMatchFinaleModal`, `AthleteProfileVisitModal`, `AttentionTenHub` (vivid gradient cards with large subtle background rank numerals `1–10`), `MatchClocksHub` (glowing circular Kabaddi ring with pulsing `CANT!` and Athletics centisecond `RECORD CHASE` bar), `SignatureAnimationsHub`, `ChooseYourIconModal`, `SixPrototypeStage`.
- **102 Local 3D Star Avatars:** Stored as optimized local JPEGs in `apps/web/public/avatars/*.jpg` (zero base64 bloat in JS), mapped in `apps/web/src/lib/starAvatars.ts` — Cricket `29`, Kabaddi `12`, Football `16`, other 9 sports `5` each (`102` total).
- **Engine Safeguards (`apps/web/src/lib/`):**
  - `celebrationEngine.ts` — Priority queue, drop logging, privacy scrubber, raw-enum/`NaN`/`undefined` sanitizer, Concept C fallback, device motion detection, intensity/config gates
  - `finaleData.ts` & `finaleScorecardCanvas.ts` — `MVP_FORMULA_VERSION_PROPOSAL`, `computeCricketMvpPoints()`, 3-size poster export with real avatar drawImage, `NO ICON` fallback chip, `scrubPosterText()`
  - `clockMath.ts` — Cricket CRR/RRR/projected (hides win% without data), Chess increment/flag fall/arbiter pause, Kabaddi bonus (6–7 defenders), Basketball 24/14/12 resets, drift fix, sourced record validator (`sourceUrl` + `verifiedDate`)
  - `attentionAntiAbuse.ts` — `REWARD_ECONOMY_PROPOSAL` (disabled by default), `RewardClaimGuard`, `canTriggerBirthdayWish`, `WalkoutCapTracker`, `FanCamLimiter` (6 taps/sec), `SingleVoteGuard`, `validateAuctionUnit`
  - `signatureTriggerMap.ts` — 1:1 map for all 74 signature triggers with `PREVIEW_ONLY` honesty flags and role gating
- **Admin Kill-Switch & User Preferences:** Server-side `animations` setting group (`globalEnabled`, `defaultIntensity`, 12-sport toggles) exposed via `GET /api/v1/settings/public`, merged with client `PreferencesContext` (`animationIntensity`, `animationFrequency`, `animationLanguage`, `disabledCategories`, `scorerNonCoreTakeover`, `soundEnabled` default `false`, `hapticsEnabled`, `reducedMotionMode`).

---

## 12. Admin Command Center & Governance Portal

Dedicated console at `/admin` (`AdminPortal`, `AdminShell`) with global debounced search (`/admin/search`):

| Admin Section | Panel / Endpoints | Features |
| :--- | :--- | :--- |
| **Overview** | `AdminCommandDashboard` (`/stats`, `/command-center`) | Platform KPIs, pending alerts, operational snapshot |
| **Growth & Trust** | `AdminGrowthTrustPanel` (`/growth-trust`) | Growth funnel, trust/safety metrics |
| **Verification Queues** | `AdminQueuesPanel` (`/queues/*`) | Academies, Coaches, Officials, Scorers, Content Reports, Match Disputes, Athlete Claims |
| **Articles CMS & Media** | `ArticlesCmsPanel`, `MediaLibraryPanel` (`/news/*`, `/media/*`) | Create/edit/duplicate/delete, workflow transitions, Tamil approval, revisions & restore, bulk actions, featured ordering, link options |
| **Homepage Curation & Banners** | `AdminCurationPanel` (`/curation/*`, `/master-data/*`) | Section order/visibility, Live Ticker config, featured orders, banners CRUD, master data items |
| **Live Scores, Events & Tournaments** | Entity/Admin endpoints | Create/edit/moderate/delete scores, events, tournaments, inspect tournament media |
| **Unified Entity Manager** | `EntityManagerPanel` (`/entities/:type/*`) | Users, Academies, Coaches, Officials, Programs/Courses, Athletes, Trials — list, detail, create, edit, status/verify/feature/suspend, password reset trigger, **audited PII reveal** (`/sensitive`) |
| **AI Logo Moderation** | `/ai-logos/*` | Review/moderate generated logos, configure AI logo settings |
| **Settings & Kill-Switches** | `AdminSettingsPanel` (`/settings/:group`, `/plans/:id`) | General, SEO, Languages, Registration, Scoring defaults, Feature Flags, **Animations kill-switch**, Maintenance Mode, Subscription Plans |
| **Notifications & Broadcasts** | `/notifications/templates`, `/notifications/broadcast` | Template management (`EMAIL`, `WHATSAPP`, `IN_APP`), platform broadcast logs (`BroadcastLog`) |
| **RBAC Matrix** | `AdminRbacPanel` (`/settings/rbacMatrix`, `/users/:id/role`) | Role permissions matrix per admin section, user role updates |
| **Audit Logs & Data Exports** | `/audit-logs`, `/exports/:dataset` | Full immutable `AuditLog` inspection, platform dataset exports |

---

## 13. Complete REST API Module Map

All modules mounted under `/api/v1` in `apps/api/src/app.ts` (plus `GET /api/v1/health`, `GET /api/v1/settings/public`, and `GET /sitemap.xml`):

| Mount Prefix | Module | Highlights |
| :--- | :--- | :--- |
| `/api/v1/auth` | `auth` | register, login, admin-login, logout, me |
| `/api/v1/academies` | `academies` | public search/featured/slug, register, my-academy, update |
| `/api/v1/trials` | `trials` | guest/auth trial request, my-requests, academy list/stats, status, enrol |
| `/api/v1/subscriptions` | `subscriptions` | plans, checkout, verify, academy subscription & invoices |
| `/api/v1/tournaments` | `auctions` *(first)* | create/get auction, add team/player, sell/pass, status |
| `/api/v1/tournaments` | `tournaments` | list/my/slug, create/draft/update/status/sponsors, register, entry-fee order/verify/receipt, QR check-in, certificates & verify |
| `/api/v1/tournament-os` | `tournament-os` | sport config, venues, officials, stages, format/draw, teams/squads/re-entry, rules/notice-extract/ack, scorers, fixtures/schedule/launch/advance/MVP, standings, stats, media moderation, broadcasts, SSE stream |
| `/api/v1/coaches` | `coaches` | directory, detail, my profile upsert |
| `/api/v1/coach-os` | `coach-os` | overview, athlete links/invites, training plans/assignments, assessments, bookings, squad suggestion, scouting, parent report, trial pipeline CRM |
| `/api/v1/academy-os` | `academy-os` | overview, ROI, branches, batches, students, attendance, invoices & payments |
| `/api/v1/facilities` | `facilities` | turfs, courts & nets directory |
| `/api/v1/camps` | `camps` | holiday sports camps |
| `/api/v1/courses` | `courses` | list/my/detail, create/update, enrol, progress, attendance, payment |
| `/api/v1/officials` | `officials` | directory, me profile upsert, admin verify |
| `/api/v1/scorers` | `scorers` | listings, ratings, my-listings, availability, bookings, earnings, status |
| `/api/v1/matches` | `matches` | player lookup (privacy-safe), rules, teams/roster/leaderboard, matches CRUD, SSE stream, highlights, MVP, clocks, support issues, overs, lineup confirm, CSPRNG toss flip/record, status, officials, scorer access/handover, reports/resolve, events/commentary/correct/undo, verify |
| `/api/v1/invites` | `invites` | authenticated list/create/remind-all/resend/revoke + public token get/accept/decline/report-spam |
| `/api/v1/athletes` | `athletes` | directory, leaderboards, detailed-leaderboard, compare, QR scan, me dashboard/pathway/profile/sports/career/achievements/media/goals/verification, claim-or-report, admin claims/verify |
| `/api/v1/scores` | `scores` | public live score center (short HTTP cache `max-age=5`) |
| `/api/v1/news` | `news` | public articles (short HTTP cache `max-age=30`) |
| `/api/v1/events` | `events` | sports events & trials feed |
| `/api/v1/notifications` | `notifications` | list + unread count, mark one/all read |
| `/api/v1/curation` | `curation` | public homepage curation, banners, ticker, settings & feature flags |
| `/api/v1/ai-studio` | `ai-studio` | logos, brand kit, narratives, bio drafts, match assistant, tournament reporter, tournament genius, admin/athlete intelligence, coach genius, talent discovery, career advisor, match predictor, usage |
| `/api/v1/admin` | `admin` | stats, command center, growth-trust, search, queues, academies, users, news CMS, media, events, scores, athletes, coaches, tournaments, trials, unified entities, curation, master data, settings, plans, broadcasts, audit logs, exports, AI logos |

---

## 14. Database Schema Inventory (81 Prisma Models)

| Domain | Count | Prisma Models |
| :--- | :-: | :--- |
| **Core Users & Orgs** | 3 | `User`, `OrganisationMembership`, `AuditLog` |
| **Academies & Trials** | 6 | `Academy`, `AcademyLocation`, `AcademyCoach`, `TrialRequest`, `TrialAudit`, `SportsFacility` |
| **Academy OS** | 5 | `AcademyBranch`, `AcademyBatch`, `AcademyStudent`, `AcademyAttendance`, `AcademyInvoice` |
| **Subscriptions & Payments** | 3 | `SubscriptionPlan`, `AcademySubscription`, `PaymentTransaction` |
| **Coaches & Coach OS** | 6 | `CoachProfile`, `CoachAthleteLink`, `TrainingPlan`, `TrainingPlanAssignment`, `CoachAssessment`, `CoachBooking` |
| **Courses & Camps** | 3 | `TrainingCourse`, `CourseEnrolment`, `Camp` |
| **Athletes & Passports** | 7 | `AthleteProfile`, `AthleteSportProfile`, `AthleteCareerEntry`, `AthleteAchievement`, `AthleteMedia`, `AthleteGoal`, `AthleteClaimOrReport` |
| **Matches, Teams & Scoring** | 11 | `Team`, `TeamMember`, `ScoringMatch`, `MatchEvent`, `MatchLineupPlayer`, `MatchCorrection`, `SportRuleProfile`, `PlayerMatchStat`, `MatchReport`, `LiveMatch`, `Invite` |
| **Tournaments & Tournament OS** | 13 | `Tournament`, `TournamentRegistration`, `TournamentVenue`, `TournamentOfficial`, `TournamentFixture`, `TournamentStanding`, `TournamentStage`, `TournamentTeam`, `TournamentRule`, `TournamentRuleAck`, `TournamentScorer`, `PlayerTournamentStat`, `TournamentMedia` |
| **Auctions** | 4 | `TournamentAuction`, `AuctionTeam`, `AuctionPlayer`, `AuctionBid` |
| **Officials & Scorers** | 4 | `OfficialProfile`, `ScorerListing`, `ScorerBooking`, `ScorerRating` |
| **News, Events & Media CMS** | 5 | `NewsArticle`, `NewsSlugRedirect`, `MediaAsset`, `NewsRevision`, `SportsEvent` |
| **Curation, Settings & Notifications** | 8 | `HomepageSectionConfig`, `HomepageBanner`, `MasterDataItem`, `HomepageCurationSetting`, `PlatformSetting`, `Notification`, `NotificationTemplate`, `BroadcastLog` |
| **Moderation & AI Brand Assets** | 3 | `ContentReport`, `AiLogoAsset`, `BrandKit` |

*(Total exact model definitions in `apps/api/prisma/schema.prisma`: **81**.)*

---

## 15. Shared Packages & Domain Engines

Located in `packages/shared/src/`:
- `constants/` — platform enums, roles, sport lists, localities
- `schemas/` — shared Zod validation schemas
- `types/` — shared API/domain TypeScript types
- `tournaments/commentaryEngine.ts` — structured multi-sport ball/event commentary
- `tournaments/cricketDisplay.ts` — Cricket display & overs/bowler cap helpers (`recommendMaxOversPerBowler`, `validateCustomOvers`)
- `tournaments/inviteEngine.ts` — invite lifecycle/token logic
- `tournaments/mvpEngine.ts` — shared MVP computation helpers
- `tournaments/posterGuard.ts` — poster sanitization & privacy guard
- `tournaments/seriesEngine.ts` — `computeSeriesState`, `computeSeriesStats`, `computePlayerOfSeries`
- `tournaments/sportConfig.ts` — per-sport tournament rules, formats & defaults

---

## 16. Theme, Branding, Mobile UX, PWA, SEO & Security

- **Official Brand Identity:** Diamond Spark **Ghuru Eye** logo (`apps/web/public/brand/sports-ghuru-eye.jpg`, SVG component `GhuruEyeLogo.tsx`, `favicon.svg`). Brand brief PDF available at `docs/Sports-Ghuru-Logo-and-Brand-Brief.pdf`.
- **Theme System:** `system` (default, reacts to live OS scheme changes), `light`, and `dark` persisted via `PreferencesContext` with dynamic `<meta name="theme-color">`.
- **Mobile-First Design:** Sticky `MobileBottomNav` (Home, Scores, central `+ Create`, Athletes, Profile/Sign In), `MobileStickyCTA`, `BottomSheet`, `FilterDrawer`, `touch-target` sizing, full-screen distraction-free scorer consoles.
- **PWA & Assets:** `manifest.webmanifest`, `sw.js`, `robots.txt`, dynamic DB-backed `/sitemap.xml`.
- **SEO:** Route-level dynamic titles/descriptions (`ROUTE_SEO` + `useSeo`), OG metadata support, `NewsSlugRedirect` for preserved article links.
- **Performance:** Route-level code splitting for all pages, gzip compression, short-lived cache headers on public `/news` & `/scores` & `/settings/public`, CSS isolation (prototype CSS split out of global bundle).
- **Security & Privacy:** Helmet CSP, HSTS, strict CORS origin matching, CSRF origin checks on mutating methods, dual IP+account rate limiters on auth, public write limiters on guest endpoints, phone masking & exact-match player lookup, guardian minor privacy controls, audited PII reveals in Admin, privacy scrubber on posters/celebrations, `AppErrorBoundary` crash safety.

---

## 17. Honest Pre-Launch Status & Pending Owner Items

To keep this reference transparent and production-accurate:
- **Giannis Antetokounmpo Avatar:** Flagged `provisional: true` inside the 102-icon library (supplied reference image mismatched team jersey; replace with corrected photo before locking).
- **Likeness Rights:** Confirm commercial rights / licensing for real-athlete star portraits before public marketing launch.
- **MVP Bonus Table & Reward Economy:** Core anchors (`1 run = 1`, `wicket = 10`) are implemented; bonus multipliers (`MVP_BONUS_TABLE_PROPOSAL`) and `REWARD_ECONOMY_PROPOSAL` (disabled by default) await owner sign-off.
- **Animation Kit Runtime Settings vs Backend Kill-Switch:** `animation-code-kit` persists per-device preferences in `localStorage` (`sg-animation-settings`), while platform-wide admin kill-switch lives on `PlatformSetting` (`GET /api/v1/settings/public`). Sound defaults **OFF** everywhere.
- **Optional Future Wiring:** Connecting `AvatarReactions` inside `AthletesPage.tsx` and wiring `useAnimations().play(...)` directly into live scorer buttons (currently `AnimationProvider` is mounted globally and all 136 kit animations are live in `/dev/animations`).
- **Database Migration Cutover:** Ensure production hosting (`Vercel`) `DATABASE_URL` points to the new Neon PostgreSQL pooler before deleting the old Neon database project.
- **Demo Accounts & Secret Hygiene:** Remove any demo/seed admin credentials before opening public traffic; keep `.env` secrets out of source control and documentation.
- **Verification Tests Present:** Unit/QA test suites exist for all 12 sports engines (`cricket`, `football`, `basketball`, `volleyball`, `kabaddi`, `racket`, `tabletennis`, `hockey`, `athletics`, `swimming`, `chess`), `celebration-engine`, `toss-phase2`, `multisport-phase3`, `mvp-phase4`, `avatars-phase5`, `signatures-phase6`, `clocks-phase7`, `attention-phase8`, `registry-rescue-phase1`, plus E2E (`apps/api/test-e2e.ts`).
