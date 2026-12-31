/**
 * Single source of truth for /app showcase copy, honesty badges,
 * exact 136-registry animation IDs, 12 sports, 9 scorecard models, and MVP formula.
 */

export type FeatureStatusBadge = 'LIVE_WEB' | 'COMING_APP' | 'IN_TESTING' | 'STAGED';

export const BADGE_META: Record<
  FeatureStatusBadge,
  { label: string; shortLabel: string; className: string; webCell: string; appCell: string }
> = {
  LIVE_WEB: {
    label: 'AVAILABLE ON WEB',
    shortLabel: 'Live on web',
    className: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40',
    webCell: 'Available',
    appCell: 'Coming',
  },
  IN_TESTING: {
    label: 'IN TESTING',
    shortLabel: 'In testing',
    className: 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40',
    webCell: 'In testing',
    appCell: 'Coming',
  },
  COMING_APP: {
    label: 'COMING IN APP',
    shortLabel: 'Coming in app',
    className: 'bg-sky-500/15 text-sky-300 border border-sky-500/40',
    webCell: '—',
    appCell: 'Coming',
  },
  STAGED: {
    label: 'COMING SOON — STAGED',
    shortLabel: 'Staged',
    className: 'bg-amber-500/10 text-amber-300 border border-amber-400/40',
    webCell: '—',
    appCell: 'Staged',
  },
};

export const EXACT_12_SPORTS = [
  'Cricket',
  'Kabaddi',
  'Football',
  'Badminton',
  'Volleyball',
  'Basketball',
  'Tennis',
  'Table Tennis',
  'Hockey',
  'Athletics',
  'Swimming',
  'Chess',
] as const;

/** Shared MVP points config — guarantees exact arithmetic across breakdown + poster PNG. */
export const MVP_POINTS_CONFIG = {
  run: 1,
  wicket: 10,
} as const;

/** Verified exact IDs from apps/web/src/animations/kit/registry.ts (136 entries total). */
export const DEMO_MOMENTS: Array<{
  id: string;
  sport: string;
  label: string;
  tamil: string;
  player: string;
  team: string;
  scoreLine: string;
}> = [
  { id: 'core.cricket.six', sport: 'Cricket', label: 'SIX!', tamil: 'சிக்ஸர்!', player: 'Sample Batter', team: 'Chennai XI (Sample)', scoreLine: '6 Runs' },
  { id: 'core.cricket.four', sport: 'Cricket', label: 'FOUR!', tamil: 'பவுண்டரி!', player: 'Sample Batter', team: 'Chennai XI (Sample)', scoreLine: '4 Runs' },
  { id: 'core.cricket.wicket', sport: 'Cricket', label: 'WICKET!', tamil: 'விக்கெட்!', player: 'Sample Bowler', team: 'Marina CC (Sample)', scoreLine: '10 MVP pts' },
  { id: 'core.cricket.fifty', sport: 'Cricket', label: 'FIFTY!', tamil: 'அரைசதம்!', player: 'Sample Batter', team: 'Chennai XI (Sample)', scoreLine: '50 Runs' },
  { id: 'sport.moment.kabaddi.super-raid', sport: 'Kabaddi', label: 'Super Raid', tamil: 'சூப்பர் ரெய்டு!', player: 'Sample Raider', team: 'Tigers VII (Sample)', scoreLine: '3 Raid pts' },
  { id: 'sport.moment.football.goal', sport: 'Football', label: 'Goal!', tamil: 'கோல்!', player: 'Sample Forward', team: 'Coastal FC (Sample)', scoreLine: '1 Goal' },
  { id: 'sport.moment.badminton.smash', sport: 'Badminton', label: 'Smash!', tamil: 'ஸ்மாஷ்!', player: 'Sample Player', team: 'Court Kings (Sample)', scoreLine: '21-19' },
  { id: 'sport.moment.volleyball.spike', sport: 'Volleyball', label: 'Spike!', tamil: 'ஸ்பைக்!', player: 'Sample Spiker', team: 'Bay Spikers (Sample)', scoreLine: '1 Point' },
  { id: 'sport.moment.basketball.dunk', sport: 'Basketball', label: 'Dunk!', tamil: 'டங்க்!', player: 'Sample Guard', team: 'Hoops SC (Sample)', scoreLine: '+2 pts' },
  { id: 'sport.moment.tennis.ace', sport: 'Tennis', label: 'Ace!', tamil: 'ஏஸ்!', player: 'Sample Server', team: 'Serve Club (Sample)', scoreLine: '40-15' },
  { id: 'sport.moment.table-tennis.smash', sport: 'Table Tennis', label: 'TT Smash', tamil: 'ஸ்மாஷ்!', player: 'Sample Player', team: 'Spinners (Sample)', scoreLine: '11-9' },
  { id: 'sport.moment.hockey.goal', sport: 'Hockey', label: 'Hockey Goal', tamil: 'கோல்!', player: 'Sample Striker', team: 'Stick XI (Sample)', scoreLine: '2-1' },
  { id: 'sport.moment.athletics.gold', sport: 'Athletics', label: 'Gold Finish', tamil: 'தங்கம்!', player: 'Sample Runner', team: 'Track Club (Sample)', scoreLine: '1st Place' },
  { id: 'sport.moment.swimming.gold', sport: 'Swimming', label: 'Pool Gold', tamil: 'தங்கம்!', player: 'Sample Swimmer', team: 'Waves SC (Sample)', scoreLine: '1st Place' },
  { id: 'sport.moment.chess.checkmate', sport: 'Chess', label: 'Checkmate', tamil: 'செக்மேட்!', player: 'Sample Player', team: 'Board Club (Sample)', scoreLine: '1-0' },
  { id: 'after.match.mvp-reveal', sport: 'After Match', label: 'MVP Reveal', tamil: 'MVP விருது!', player: 'Sample MVP', team: 'Chennai XI (Sample)', scoreLine: '72 pts' },
];

export const CLOCK_IDS = [
  'clock.kabaddi-raid',
  'clock.football',
  'clock.athletics',
  'clock.basketball-shot',
  'clock.chess',
  'clock.cricket-chase',
  'clock.tennis-plus',
] as const;

export const ATTENTION_IDS = [
  'attention.walkout-entrance',
  'attention.whatsapp-status-maker',
  'attention.birthday-wish',
  'attention.jersey-reveal',
  'attention.auction-hammer',
  'attention.last-ball-thriller',
  'attention.scratch-card',
  'attention.spin-wheel',
  'attention.fan-cam-meter',
  'attention.derby-day',
] as const;

export interface FeatureChapterItem {
  id: string;
  eyebrow: string;
  title: string;
  tanglish: string;
  body: string;
  bullets: string[];
  badge: FeatureStatusBadge;
  webRoute?: string;
  webCtaLabel?: string;
  sampleTag: string;
  sampleTitle: string;
  sampleLines: string[];
}

export const FEATURE_CHAPTERS: FeatureChapterItem[] = [
  {
    id: 'live-scoring',
    eyebrow: 'Chapter 01 · Scoring',
    title: 'Live Scoring for Every Sport You Play',
    tanglish: 'Cricket-la irundhu Kabaddi varaikkum — ellame live.',
    body: 'Ball-by-ball cricket, raid-by-raid kabaddi, goals, sets, baskets, and points across 12 sports. Rule engine enforces the score; big tap targets built for one thumb.',
    bullets: [
      '12 sports with sport-specific rule engines',
      'Fast scoring console with safe undo',
      'Shareable live scoreboard link for family & fans',
    ],
    badge: 'LIVE_WEB',
    webRoute: '/scores',
    webCtaLabel: 'See Live Scoring on Web',
    sampleTag: 'SAMPLE SCORECARD',
    sampleTitle: 'Chennai XI vs Marina CC (T10)',
    sampleLines: ['Chennai XI: 94/3 (8.2 ov) · CRR 11.28', 'Sample Batter A: 42* (22) · 4s: 4 · 6s: 3', 'Sample Bowler: 1.2 - 0 - 14 - 1'],
  },
  {
    id: 'tournaments',
    eyebrow: 'Chapter 02 · Compete',
    title: 'Host a Tournament Like a Pro',
    tanglish: 'Fixture, points table, poster — organiser-ku full control.',
    body: 'Create fixtures, groups, points tables, live scores, and winner posters from one place. Built for street tournaments, school leagues, and academy cups.',
    bullets: [
      'Formats, fixtures & automatic points table',
      'Public tournament page fans follow live',
      'On-ground mobile control coming in app',
    ],
    badge: 'LIVE_WEB',
    webRoute: '/tournaments',
    webCtaLabel: 'Explore Tournaments',
    sampleTag: 'SAMPLE TABLE',
    sampleTitle: 'Chennai Cup · Group A',
    sampleLines: ['1. Sample Kings — 3W 0L · 6 pts', '2. Sample Strikers — 2W 1L · 4 pts', '3. Sample Warriors — 1W 2L · 2 pts'],
  },
  {
    id: 'invitations',
    eyebrow: 'Chapter 03 · Team Up',
    title: 'One Link. Full Team. Match On.',
    tanglish: 'Orey link, ellarum ulla — match start.',
    body: 'Share one clean invite card on WhatsApp with ground, date, time, and format. Players, captains, and scorers join with clear roles — no phone-number chasing.',
    bullets: [
      'WhatsApp-ready invite card & link',
      'Ground, timing, and format shown upfront',
      'One-tap join as player, scorer, or fan',
    ],
    badge: 'LIVE_WEB',
    webRoute: '/matches',
    webCtaLabel: 'Open Matches Hub',
    sampleTag: 'SAMPLE INVITE',
    sampleTitle: 'Sunday Morning T10 · Anna Nagar',
    sampleLines: ['Format: 10 Overs · Tennis Ball', 'Slots Filled: 14 / 16 Players', 'Roles: Captain · Scorer · Players'],
  },
  {
    id: 'posters',
    eyebrow: 'Chapter 04 · Showcase',
    title: 'After the Match, Your Poster Is Ready',
    tanglish: 'Match mudinjadhum, un poster ready.',
    body: 'Turn every match into a 1080×1350 poster made for WhatsApp Status and Instagram — both team logos, clean 4s/6s stats, QR code, and English/Tamil toggle.',
    bullets: [
      '9 scorecard & milestone poster models',
      '1080×1350 feed + 1080×1920 WhatsApp Status',
      'Instant PNG export previewed below',
    ],
    badge: 'IN_TESTING',
    sampleTag: 'SAMPLE POSTER',
    sampleTitle: 'Final Result · Match Card',
    sampleLines: ['Winner: Sample XI by 18 runs', '4s & 6s + bowling Econ formatted cleanly', 'EN / தமிழ் caption preview included'],
  },
  {
    id: 'mvp-points',
    eyebrow: 'Chapter 05 · Fair Recognition',
    title: 'MVP With Transparent Points',
    tanglish: 'MVP yaaru-nu sanda vendaam — points-eh sollum.',
    body: 'No black-box algorithm. Every MVP point is shown line by line: 1 run = 1 point and 1 wicket = 10 points — try the live arithmetic demo below.',
    bullets: [
      '1 run = 1 pt · 1 wicket = 10 pts',
      'Line-by-line calculation visible on card',
      'Admin override only with logged reason',
    ],
    badge: 'LIVE_WEB',
    webRoute: '/leaderboards',
    webCtaLabel: 'View Leaderboards',
    sampleTag: 'SAMPLE BREAKDOWN',
    sampleTitle: 'Demo Player · 72 MVP Pts',
    sampleLines: ['Runs: 42 × 1 pt = 42 pts', 'Wickets: 3 × 10 pts = 30 pts', 'Total: 72 pts (exact sum)'],
  },
  {
    id: 'athlete-passport',
    eyebrow: 'Chapter 06 · Identity',
    title: 'Athlete Passport + Create Your Avatar',
    tanglish: 'Ungal photo, ungal avatar, ungal moment.',
    body: 'Every match, medal and milestone stamps your athlete passport. Upload your photo, style your own avatar, and build a profile card worth sharing.',
    bullets: [
      'Client-side Create Your Avatar studio (nothing uploaded in demo)',
      'Diamond Spark frames, halo colours & Wave/Celebrate/Power-Up reactions',
      'Guardian-first privacy on minor profiles',
    ],
    badge: 'IN_TESTING',
    webRoute: '/app#avatars',
    webCtaLabel: 'Try Create Your Avatar',
    sampleTag: 'SAMPLE PASSPORT',
    sampleTitle: 'Demo Athlete · Chennai',
    sampleLines: ['Sports: Cricket · Kabaddi', 'Status: Create Your Avatar Demo', 'Privacy: Photo stays on device'],
  },
  {
    id: 'academies',
    eyebrow: 'Chapter 07 · Train',
    title: 'Find the Right Academy. Book a Trial.',
    tanglish: 'Veetukku pakkathula nalla academy — trial book pannidu.',
    body: 'Search Chennai academies by sport and area, inspect batches and coaches, and submit a trial enquiry in minutes without ten missed phone calls.',
    bullets: [
      'Sport & Chennai area filtering',
      'Guardian-safe trial enquiry flow',
      'In-app reminders coming with the app',
    ],
    badge: 'LIVE_WEB',
    webRoute: '/academies',
    webCtaLabel: 'Explore Academies',
    sampleTag: 'SAMPLE LISTING',
    sampleTitle: 'Anna Nagar · Multi-Sport Academy',
    sampleLines: ['Sports: Cricket, Badminton, Athletics', 'Batches: Morning & Evening', 'Action: Request a Trial'],
  },
  {
    id: 'turfs',
    eyebrow: 'Chapter 08 · Play Anytime',
    title: 'Book Your Turf, Skip the Phone Tag',
    tanglish: 'Ground free-a? Paathu book pannidu.',
    body: 'Browse Chennai turfs & grounds and send slot enquiries on web today. Live instant slot locking and team cost-split arrive in a later app phase.',
    bullets: [
      'Turf & ground discovery directory',
      'Slot enquiry live on web',
      'Instant booking & cost-split staged',
    ],
    badge: 'STAGED',
    webRoute: '/facilities',
    webCtaLabel: 'Browse Turfs on Web',
    sampleTag: 'SAMPLE SLOTS',
    sampleTitle: 'Floodlight Box Turf · Velachery',
    sampleLines: ['06:00 PM – 07:00 PM · Enquiry Open', '07:00 PM – 08:00 PM · Enquiry Open', 'Instant Pay-and-Lock: Staged'],
  },
  {
    id: 'coach-portal',
    eyebrow: 'Chapter 09 · Coaching',
    title: 'Coaches, Your Batch in Your Pocket',
    tanglish: 'Attendance, progress, message — ellame orey idam.',
    body: 'Replace scattered registers and chat threads with clean batch schedules, attendance, and player progress updates parents can trust.',
    bullets: [
      'Batch attendance & training logs',
      'Parent-friendly progress updates',
      'Mobile coach toolkit in testing',
    ],
    badge: 'IN_TESTING',
    webRoute: '/coach-portal',
    webCtaLabel: 'Open Coach Portal',
    sampleTag: 'SAMPLE BATCH',
    sampleTitle: 'U-14 Evening Batch (Sample)',
    sampleLines: ['Attendance: 16 / 18 present', 'Focus: Footwork & Fielding', 'Next Session: Tomorrow 4:30 PM'],
  },
  {
    id: 'scorer-earnings',
    eyebrow: 'Chapter 10 · Respect',
    title: 'Good Scorers Deserve More Than Thanks',
    tanglish: 'Score panna theriyuma? Mariyaadhaiyum varum.',
    body: 'Tournaments need reliable scorers. We are designing a scorer programme to help skilled scorers get discovered, rated, and compensated — programme terms announced at launch.',
    bullets: [
      'Get discovered by local tournaments',
      'Build trust from verified match history',
      'Earnings programme terms coming at launch',
    ],
    badge: 'STAGED',
    sampleTag: 'PROGRAMME STAGED',
    sampleTitle: 'Scorer Profile (Launching Later)',
    sampleLines: ['Verified matches & accuracy rating', 'No rates or ₹ amounts invented yet', 'Register interest to be notified'],
  },
  {
    id: 'sports-news',
    eyebrow: 'Chapter 11 · Local Voice',
    title: 'Chennai Sports News, in English & Tamil',
    tanglish: 'Nammooru sports news — Tamil-layum, English-layum.',
    body: 'Local academy highlights, match reports, and tournament stories curated manually by our editorial desk from News Ghuru & Amaze Times teams — in English and தமிழ்.',
    bullets: [
      'Manual editorial curation with source credit',
      'English + Tamil (தமிழ்) editions',
      'Personalised sport alerts coming in app',
    ],
    badge: 'LIVE_WEB',
    webRoute: '/news',
    webCtaLabel: 'Read Sports News',
    sampleTag: 'SAMPLE FEED',
    sampleTitle: 'EN / தமிழ் Editions',
    sampleLines: ['Match reports with credited desk sources', 'Source: Sports Ghuru / News Ghuru / Amaze Times', 'App push alerts: Coming in App'],
  },
  {
    id: 'celebrations',
    eyebrow: 'Chapter 12 · Emotion',
    title: '136 Celebrations, 7 Clocks & Top 10 Hooks',
    tanglish: 'SIX adicha screen adhiranum — adhaan Sports Ghuru.',
    body: 'Every big play earns a full-screen arena celebration — never a tiny emoji. Our animation kit packs 136 registry entries including the approved SIX and Coin Toss benchmarks.',
    bullets: [
      '136 registry animations across 12 sports',
      'Exact Coin Toss ceremony & 7 live clocks',
      'Sound OFF by default · reduced-motion safe',
    ],
    badge: 'COMING_APP',
    sampleTag: '136 REGISTRY',
    sampleTitle: 'Built for Big Moments',
    sampleLines: ['5 Core · 33 Sport Moments · 3 After-Match', '74 Signature · 7 Clocks · 10 Attention · 4 Avatar', 'Tap real moments in the demo below'],
  },
];

export const ROLE_ITEMS = [
  {
    id: 'player',
    label: 'Player',
    headline: 'Play. Shine. Get Seen.',
    tanglish: 'Un aattam, ellarukkum theriyum.',
    bullets: ['Live scoring across 12 sports', 'Full-screen celebrations & MVP posters', 'Sporting passport with Create Your Avatar'],
    badge: 'COMING_APP' as FeatureStatusBadge,
    ctaLabel: 'Notify Me',
  },
  {
    id: 'parent',
    label: 'Parent',
    headline: 'Follow Every Match, Book Every Trial',
    tanglish: 'Paiyan match, phone-laye paarunga.',
    bullets: ['Shareable live match link from home', 'Safe academy trial enquiries', 'Guardian-first privacy on minor profiles'],
    badge: 'LIVE_WEB' as FeatureStatusBadge,
    ctaLabel: 'Explore Academies',
    ctaRoute: '/academies',
  },
  {
    id: 'coach',
    label: 'Coach',
    headline: 'Less Register. More Coaching.',
    tanglish: 'Paper work kammi, coaching jaasthi.',
    bullets: ['Simple batch attendance logs', 'Schedule & session management', 'Clear progress updates for parents'],
    badge: 'IN_TESTING' as FeatureStatusBadge,
    ctaLabel: 'Open Coach Portal',
    ctaRoute: '/coach-portal',
  },
  {
    id: 'organiser',
    label: 'Organiser',
    headline: 'Your Tournament, Pro-Level',
    tanglish: 'Tournament perusa, tension kammi.',
    bullets: ['Fixtures, groups & points tables', 'Live scores shared with every team', 'Winner & MVP posters built in'],
    badge: 'LIVE_WEB' as FeatureStatusBadge,
    ctaLabel: 'Host a Tournament',
    ctaRoute: '/tournaments',
  },
  {
    id: 'scorer',
    label: 'Scorer',
    headline: 'Your Skill. Your Stage.',
    tanglish: 'Score panna unakku mariyaadhai.',
    bullets: ['Fast one-thumb scoring console', 'Verified scorer profile & history', 'Earnings programme coming staged'],
    badge: 'STAGED' as FeatureStatusBadge,
    ctaLabel: 'Register Scorer Interest',
  },
  {
    id: 'academy',
    label: 'Academy',
    headline: 'Fill Batches, Not Enquiry Books',
    tanglish: 'Trial booking, direct-a ungalukku.',
    bullets: ['Chennai sport & area discovery', 'Direct trial enquiry dashboard', 'Coaches, batches & camps in one hub'],
    badge: 'LIVE_WEB' as FeatureStatusBadge,
    ctaLabel: 'List Your Academy',
    ctaRoute: '/list-your-academy',
  },
];

export const SCORECARD_MODELS = [
  { id: 'result', titleEn: 'Result Poster', titleTa: 'முடிவு போஸ்டர்', ratio: '1080×1350', lineEn: 'Winner slam + victory margin', lineTa: 'வெற்றி வித்தியாசத்துடன்' },
  { id: 'innings', titleEn: 'Innings Scorecard', titleTa: 'இன்னிங்ஸ் ஸ்கோர்கார்ட்', ratio: '1080×1350', lineEn: 'Batting R B 4s 6s SR · Bowling O M R W Econ', lineTa: '4s/6s மற்றும் பந்துவீச்சு' },
  { id: 'mvp', titleEn: 'MVP Transparent Points', titleTa: 'MVP புள்ளிகள் அட்டை', ratio: '1080×1350', lineEn: '1 run = 1 pt · 1 wicket = 10 pts', lineTa: '1 ரன் = 1 · 1 விக்கெட் = 10' },
  { id: 'milestone', titleEn: 'Milestone Poster', titleTa: 'சாதனை போஸ்டர்', ratio: '1080×1350', lineEn: 'Fifty / Hundred / Super 10 / High 5', lineTa: 'அரைசதம் / சதம் / சூப்பர் 10' },
  { id: 'playing-xi', titleEn: 'Playing XI Poster', titleTa: 'விளையாடும் 11', ratio: '1080×1350', lineEn: 'Captains, wicketkeeper & squad roles', lineTa: 'கேப்டன் மற்றும் அணி பட்டியல்' },
  { id: 'toss', titleEn: 'Toss Poster', titleTa: 'டாஸ் போஸ்டர்', ratio: '1080×1350', lineEn: 'Call, result, choice & proof code', lineTa: 'டாஸ் முடிவு மற்றும் சான்று' },
  { id: 'series', titleEn: 'Series Poster', titleTa: 'தொடர் போஸ்டர்', ratio: '1080×1350', lineEn: '3 / 5 match score & Player of Series', lineTa: 'தொடர் முன்னிலை & விருது' },
  { id: 'passport', titleEn: 'Athlete Passport Card', titleTa: 'விளையாட்டு பாஸ்போர்ட்', ratio: '1080×1350', lineEn: 'Your custom avatar, career stamps & sport', lineTa: 'உங்கள் அவதார் & சாதனைகள்' },
  { id: 'wa-status', titleEn: 'WhatsApp Status 9:16', titleTa: 'வாட்ஸ்அப் ஸ்டேட்டஸ்', ratio: '1080×1920 + 1080²', lineEn: 'Ready for Status & square feed', lineTa: 'ஸ்டேட்டஸ் & சதுர பதிப்பு' },
] as const;

export const APP_FAQS = [
  {
    q: 'When is the Sports Ghuru app launching?',
    a: 'Soon. We are in the final stretch and will message the notify list the moment the Google Play listing goes live. We would rather launch right than launch twice.',
  },
  {
    q: 'Is the app on the Google Play Store right now?',
    a: 'Not yet. Any download link claiming to be the Sports Ghuru app today is not us. Join Notify Me and we will send you the official link when live.',
  },
  {
    q: 'What can I use today on the website?',
    a: 'Explore Chennai academies, book trial enquiries, read English & Tamil sports news, view tournaments, and use available live scoring. Items badged "Coming in App" arrive with the mobile app.',
  },
  {
    q: 'Which 12 sports are covered?',
    a: 'Cricket, Kabaddi, Football, Badminton, Volleyball, Basketball, Tennis, Table Tennis, Hockey, Athletics, Swimming, and Chess. See the checklist above for per-feature status.',
  },
  {
    q: 'Is the app free?',
    a: 'Downloading and core features for players and fans will be free; some academy/tournament services may have plans — details at launch.',
  },
  {
    q: 'I run an academy or tournament. How do I join?',
    a: 'List your academy or explore tournament hosting from the website today, or join the notify list with your role selected and our team will reach out.',
  },
];

/** No-PII showcase analytics helper (no external vendor added). */
export function trackShowcaseEvent(event: string, props: Record<string, string | number | boolean> = {}) {
  try {
    if (typeof window === 'undefined') return;
    const payload = { event, ...props, ts: Date.now() };
    window.dispatchEvent(new CustomEvent('sg:showcase-event', { detail: payload }));
    if ((import.meta as any).env?.DEV) {
      // eslint-disable-next-line no-console
      console.debug('[sg-analytics]', payload);
    }
  } catch {
    // ignore
  }
}
