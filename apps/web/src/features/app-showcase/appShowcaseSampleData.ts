import type { PosterData } from '../../animations/kit/poster.js';
import type { FinaleData } from '../../lib/finaleData.js';
import { ORIGINAL_SAMPLE_CREST_URL } from '../../lib/starAvatars.js';

/**
 * Clearly SAMPLE-labelled Chennai sports data adapters for /app real components.
 * Rules:
 * - Zero live claims (all marked SAMPLE).
 * - Zero private phone/email/PII.
 * - id: '' on match objects prevents ScorecardViews from firing ServerClockBanner API requests.
 * - QR URLs point exclusively to /app.
 */

export const SAMPLE_MATCH_URL =
  typeof window !== 'undefined' ? `${window.location.origin}/app` : 'https://sports-ghuru-website.vercel.app/app';

export const SAMPLE_CRICKET_MATCH = {
  id: '',
  sport: 'Cricket',
  title: 'Chennai XI vs Marina CC (SAMPLE)',
  format: 'T20 • 20 Overs',
  status: 'COMPLETED',
  venue: 'Marina Ground',
  city: 'Chennai',
  team1Name: 'Chennai XI',
  team2Name: 'Marina CC',
  team1Color: '#f5c542',
  team2Color: '#06b6d4',
  team1ScoreDisplay: '186/4 (20.0)',
  team2ScoreDisplay: '172/8 (20.0)',
  resultSummary: 'SAMPLE: Chennai XI won by 14 runs',
  shotZones: {
    Straight: 24,
    Covers: 38,
    Point: 16,
    'Third Man': 10,
    'Fine Leg': 14,
    'Square Leg': 22,
    'Mid-Wicket': 34,
    'Long-On': 28,
  },
  rulesConfig: {
    team1Roster: [
      { playerName: 'Arjun S (Sample)', isSub: false },
      { playerName: 'Karthik M (Sample)', isSub: false },
      { playerName: 'Vignesh R (Sample)', isSub: false },
      { playerName: 'Dinesh K (Sample)', isSub: false },
      { playerName: 'Surya N (Sample)', isSub: false },
      { playerName: 'Pradeep T (Sample)', isSub: false },
      { playerName: 'Bala V (Sample)', isSub: false },
    ],
    team2Roster: [
      { playerName: 'Rahul P (Sample)', isSub: false },
      { playerName: 'Naveen D (Sample)', isSub: false },
      { playerName: 'Manoj S (Sample)', isSub: false },
      { playerName: 'Harish K (Sample)', isSub: false },
      { playerName: 'Deepak R (Sample)', isSub: false },
      { playerName: 'Santhosh B (Sample)', isSub: false },
      { playerName: 'Ashwin G (Sample)', isSub: false },
    ],
  },
  lineups: [],
  state: {
    innings: [
      {
        inningsNumber: 1,
        battingTeam: 'Chennai XI',
        bowlingTeam: 'Marina CC',
        runs: 186,
        wickets: 4,
        oversDisplay: '20.0',
        isCompleted: true,
        extras: { wides: 6, noBalls: 1, byes: 2, legByes: 3, penalty: 0 },
        partnerships: [
          { wicketNumber: 1, batter1: 'Arjun S (Sample)', batter2: 'Karthik M (Sample)', runs: 54, balls: 34 },
          { wicketNumber: 2, batter1: 'Arjun S (Sample)', batter2: 'Vignesh R (Sample)', runs: 72, balls: 46 },
        ],
        battingCard: [
          { playerName: 'Arjun S (Sample)', runs: 64, balls: 38, fours: 6, sixes: 3, strikeRate: 168.4, isOut: true, dismissalText: 'c Rahul b Deepak' },
          { playerName: 'Karthik M (Sample)', runs: 28, balls: 21, fours: 3, sixes: 1, strikeRate: 133.3, isOut: true, dismissalText: 'b Santhosh' },
          { playerName: 'Vignesh R (Sample)', runs: 48, balls: 24, fours: 4, sixes: 3, strikeRate: 200.0, isOut: false, dismissalText: 'not out' },
          { playerName: 'Dinesh K (Sample)', runs: 19, balls: 16, fours: 2, sixes: 0, strikeRate: 118.8, isOut: true, dismissalText: 'lbw b Ashwin' },
          { playerName: 'Surya N (Sample)', runs: 15, balls: 12, fours: 1, sixes: 1, strikeRate: 125.0, isOut: false, dismissalText: 'not out' },
        ],
        bowlingCard: [
          { playerName: 'Deepak R (Sample)', overs: '4.0', maidens: 0, runsConceded: 31, wickets: 2, economy: 7.75 },
          { playerName: 'Santhosh B (Sample)', overs: '4.0', maidens: 1, runsConceded: 29, wickets: 1, economy: 7.25 },
          { playerName: 'Ashwin G (Sample)', overs: '4.0', maidens: 0, runsConceded: 38, wickets: 1, economy: 9.5 },
          { playerName: 'Harish K (Sample)', overs: '4.0', maidens: 0, runsConceded: 44, wickets: 0, economy: 11.0 },
        ],
        fallOfWickets: [
          { wicketNumber: 1, score: '54/1', batterName: 'Karthik M (Sample)', over: '5.4' },
          { wicketNumber: 2, score: '126/2', batterName: 'Arjun S (Sample)', over: '13.2' },
        ],
      },
      {
        inningsNumber: 2,
        battingTeam: 'Marina CC',
        bowlingTeam: 'Chennai XI',
        runs: 172,
        wickets: 8,
        oversDisplay: '20.0',
        isCompleted: true,
        extras: { wides: 5, noBalls: 0, byes: 1, legByes: 2, penalty: 0 },
        partnerships: [],
        battingCard: [
          { playerName: 'Rahul P (Sample)', runs: 58, balls: 35, fours: 5, sixes: 2, strikeRate: 165.7, isOut: true, dismissalText: 'b Vignesh' },
          { playerName: 'Naveen D (Sample)', runs: 34, balls: 27, fours: 3, sixes: 1, strikeRate: 125.9, isOut: true, dismissalText: 'c Arjun b Bala' },
          { playerName: 'Manoj S (Sample)', runs: 29, balls: 20, fours: 2, sixes: 2, strikeRate: 145.0, isOut: false, dismissalText: 'not out' },
        ],
        bowlingCard: [
          { playerName: 'Vignesh R (Sample)', overs: '4.0', maidens: 0, runsConceded: 28, wickets: 3, economy: 7.0 },
          { playerName: 'Bala V (Sample)', overs: '4.0', maidens: 0, runsConceded: 34, wickets: 2, economy: 8.5 },
          { playerName: 'Pradeep T (Sample)', overs: '4.0', maidens: 0, runsConceded: 39, wickets: 1, economy: 9.75 },
        ],
        fallOfWickets: [],
      },
    ],
  },
};

export const SAMPLE_KABADDI_MATCH = {
  id: '',
  sport: 'Kabaddi',
  title: 'T. Nagar Titans vs Adyar Raiders (SAMPLE)',
  format: 'PKL 2×20m',
  status: 'COMPLETED',
  team1Name: 'T. Nagar Titans',
  team2Name: 'Adyar Raiders',
  playerStats: {
    'Praveen K (Sample)': { team: 'T. Nagar Titans', raidPoints: 11, tacklePoints: 1, bonusPoints: 2, superRaids: 1, mvpScore: 16 },
    'Saravanan V (Sample)': { team: 'T. Nagar Titans', raidPoints: 2, tacklePoints: 6, bonusPoints: 0, high5s: 1, mvpScore: 11 },
    'Vinoth M (Sample)': { team: 'Adyar Raiders', raidPoints: 9, tacklePoints: 2, bonusPoints: 3, mvpScore: 13 },
  },
  state: {
    team1: { name: 'T. Nagar Titans', score: 38, raidPoints: 21, tacklePoints: 11, bonusPoints: 4, allOutPoints: 2, extraPoints: 0 },
    team2: { name: 'Adyar Raiders', score: 31, raidPoints: 18, tacklePoints: 8, bonusPoints: 5, allOutPoints: 0, extraPoints: 0 },
    milestones: [{ text: 'Super Raid (3 pts) — Praveen K (Sample)' }, { text: 'High 5 — Saravanan V (Sample)' }],
    momentumTimeline: [{ delta: 2 }, { delta: 5 }, { delta: 1 }, { delta: 6 }, { delta: 4 }, { delta: 7 }],
    winProbabilityEstimate: { team1Pct: 72, team2Pct: 28, label: 'SAMPLE estimate' },
    topRaider: { name: 'Praveen K (Sample)', team: 'T. Nagar Titans', points: 13 },
    topDefender: { name: 'Saravanan V (Sample)', team: 'T. Nagar Titans', points: 6 },
    mvpPlayer: { name: 'Praveen K (Sample)', team: 'T. Nagar Titans', points: 16 },
  },
};

export const SAMPLE_FOOTBALL_MATCH = {
  id: '',
  sport: 'Football',
  title: 'Mylapore FC vs Besant Utd (SAMPLE)',
  format: '11v11 • 90m',
  status: 'COMPLETED',
  team1Name: 'Mylapore FC',
  team2Name: 'Besant Utd',
  playerStats: {
    'Vikram R (Sample)': { team: 'Mylapore FC', goals: 2, assists: 0, shotsOnTarget: 4, potmScore: 22 },
    'Akash J (Sample)': { team: 'Besant Utd', goals: 1, assists: 0, shotsOnTarget: 2, potmScore: 11 },
  },
  state: {
    period: 'FT',
    team1: { name: 'Mylapore FC', score: 2, shots: 11, shotsOnTarget: 6, corners: 5, fouls: 8, yellowCards: 1, redCards: 0 },
    team2: { name: 'Besant Utd', score: 1, shots: 8, shotsOnTarget: 3, corners: 3, fouls: 10, yellowCards: 2, redCards: 0 },
    timeline: [
      { type: 'GOAL', team: 'Mylapore FC', benefitingTeam: 'Mylapore FC', player: 'Vikram R (Sample)', minute: 23 },
      { type: 'GOAL', team: 'Besant Utd', benefitingTeam: 'Besant Utd', player: 'Akash J (Sample)', minute: 51 },
      { type: 'GOAL', team: 'Mylapore FC', benefitingTeam: 'Mylapore FC', player: 'Vikram R (Sample)', minute: 84 },
    ],
    milestones: [{ text: 'Brace — Vikram R (Sample) 23\', 84\'' }],
  },
};

export const SAMPLE_BASKETBALL_MATCH = {
  id: '',
  sport: 'Basketball',
  title: 'Velachery Hoopers vs Anna Nagar Kings (SAMPLE)',
  format: 'FIBA 4×10m',
  status: 'COMPLETED',
  team1Name: 'Velachery Hoopers',
  team2Name: 'Anna Nagar Kings',
  playerStats: {
    'Rohan D (Sample)': { team: 'Velachery Hoopers', pts: 24, fgm: 9, fga: 15, threePm: 4, threePa: 7, reb: 6, ast: 5, stl: 2, fouls: 2 },
    'Siddharth P (Sample)': { team: 'Anna Nagar Kings', pts: 19, fgm: 7, fga: 14, threePm: 2, threePa: 5, reb: 8, ast: 3, stl: 1, fouls: 3 },
  },
  state: {
    currentQuarter: 'Q4',
    team1Total: 78,
    team2Total: 71,
    team1: { teamFouls: 4, inBonus: false },
    team2: { teamFouls: 5, inBonus: true },
    quarters: {
      Q1: { team1: 18, team2: 16 },
      Q2: { team1: 21, team2: 19 },
      Q3: { team1: 20, team2: 18 },
      Q4: { team1: 19, team2: 18 },
    },
    milestones: [{ text: 'Double-double watch — Rohan D (Sample)' }],
    shotChart: [],
  },
};

export const SAMPLE_VOLLEYBALL_MATCH = {
  id: '',
  sport: 'Volleyball',
  title: 'Nungambakkam Spikers vs Saidapet Nets (SAMPLE)',
  format: 'Best of 5',
  status: 'COMPLETED',
  team1Name: 'Nungambakkam Spikers',
  team2Name: 'Saidapet Nets',
  playerStats: {
    'Senthil N (Sample)': { team: 'Nungambakkam Spikers', points: 17, kills: 12, blocks: 3, aces: 2 },
    'Gokul M (Sample)': { team: 'Saidapet Nets', points: 14, kills: 10, blocks: 2, aces: 2 },
  },
  state: {
    bestOfSets: 5,
    team1SetsWon: 3,
    team2SetsWon: 1,
    sets: [
      { setNumber: 1, team1: 25, team2: 21, winner: 'Nungambakkam Spikers' },
      { setNumber: 2, team1: 22, team2: 25, winner: 'Saidapet Nets' },
      { setNumber: 3, team1: 25, team2: 19, winner: 'Nungambakkam Spikers' },
      { setNumber: 4, team1: 25, team2: 20, winner: 'Nungambakkam Spikers' },
    ],
    milestones: [],
  },
};

export const SAMPLE_RACKET_BADMINTON_MATCH = {
  id: '',
  sport: 'Badminton',
  title: 'K. Ramesh vs A. Nair (SAMPLE)',
  format: 'BWF Best of 3',
  status: 'COMPLETED',
  team1Name: 'K. Ramesh (Sample)',
  team2Name: 'A. Nair (Sample)',
  playerStats: {
    'K. Ramesh (Sample)': { winners: 19, smashes: 11, unforcedErrors: 6, aces: 3 },
    'A. Nair (Sample)': { winners: 14, smashes: 8, unforcedErrors: 9, aces: 1 },
  },
  events: [],
  state: {
    sets: [
      { setNumber: 1, team1: 21, team2: 17, winner: 'K. Ramesh (Sample)' },
      { setNumber: 2, team1: 18, team2: 21, winner: 'A. Nair (Sample)' },
      { setNumber: 3, team1: 21, team2: 16, winner: 'K. Ramesh (Sample)' },
    ],
    milestones: [{ text: 'Smash streak — 3 straight winners' }],
    challengeHistory: [],
    cards: [],
    serviceHistory: [],
  },
};

export const SAMPLE_RACKET_TENNIS_MATCH = {
  id: '',
  sport: 'Tennis',
  title: 'S. Iyer vs R. Verma (SAMPLE)',
  format: 'ATP Best of 3',
  status: 'COMPLETED',
  team1Name: 'S. Iyer (Sample)',
  team2Name: 'R. Verma (Sample)',
  playerStats: {
    'S. Iyer (Sample)': { aces: 8, doubleFaults: 2, winners: 24, unforcedErrors: 14 },
    'R. Verma (Sample)': { aces: 5, doubleFaults: 3, winners: 18, unforcedErrors: 17 },
  },
  events: [],
  state: {
    pointDisplay1: 'AD',
    pointDisplay2: '40',
    sets: [
      { setNumber: 1, team1: 6, team2: 4, winner: 'S. Iyer (Sample)' },
      { setNumber: 2, team1: 7, team2: 6, winner: 'S. Iyer (Sample)' },
    ],
    milestones: [{ text: 'Tiebreak win 7-4 (Set 2)' }],
    challengeHistory: [],
    cards: [],
    serviceHistory: [],
  },
};

export const SAMPLE_HOCKEY_MATCH = {
  id: '',
  sport: 'Hockey',
  title: 'Egmore Eleven vs Guindy Sticks (SAMPLE)',
  format: 'FIH 4×15m',
  status: 'COMPLETED',
  team1Name: 'Egmore Eleven',
  team2Name: 'Guindy Sticks',
  events: [],
  playerStats: {
    'Muthu S (Sample)': { goals: 2, assists: 1, pcWon: 3 },
    'Raghav K (Sample)': { goals: 1, assists: 0, pcWon: 2 },
  },
  state: {
    presetKey: 'FIH_4X15',
    periodsCount: 4,
    currentPeriod: 4,
    team1: { name: 'Egmore Eleven', score: 3, q1: 1, q2: 0, q3: 1, q4: 1, pcAwarded: 5, pcGoals: 2, pcConversionPct: 40 },
    team2: { name: 'Guindy Sticks', score: 2, q1: 0, q2: 1, q3: 0, q4: 1, pcAwarded: 4, pcGoals: 1, pcConversionPct: 25 },
    milestones: [],
    cards: [],
  },
};

export const SAMPLE_TABLETENNIS_MATCH = {
  id: '',
  sport: 'Table Tennis',
  title: 'P. Subramanian vs D. Bose (SAMPLE)',
  format: 'ITTF Best of 5',
  status: 'COMPLETED',
  team1Name: 'P. Subramanian (Sample)',
  team2Name: 'D. Bose (Sample)',
  events: [],
  playerStats: {
    'P. Subramanian (Sample)': { winners: 21, servicePoints: 18, errors: 9 },
    'D. Bose (Sample)': { winners: 16, servicePoints: 14, errors: 12 },
  },
  state: {
    presetKey: 'ITTF_BO5',
    letsCount: 3,
    games: [
      { gameNumber: 1, team1: 11, team2: 7 },
      { gameNumber: 2, team1: 9, team2: 11 },
      { gameNumber: 3, team1: 11, team2: 8 },
      { gameNumber: 4, team1: 11, team2: 6 },
    ],
    milestones: [],
    cards: [],
  },
};

export const SAMPLE_ATHLETICS_MATCH = {
  id: '',
  sport: 'Athletics',
  title: 'Chennai District 100m Final (SAMPLE)',
  format: 'WA Senior',
  status: 'COMPLETED',
  team1Name: 'Heat A',
  team2Name: 'Final',
  events: [],
  state: {
    presetKey: 'WA_SENIOR',
    windMaxLegal: 2.0,
    records: [{ type: 'Meet Record', athleteName: 'K. Arun (Sample)', mark: '10.62s' }],
    sortedTrack: [
      { athleteName: 'K. Arun (Sample)', time: '10.62s', wind: '+1.1', flags: 'MR' },
      { athleteName: 'M. Nishanth (Sample)', time: '10.78s', wind: '+1.1', flags: 'PB' },
      { athleteName: 'S. Joel (Sample)', time: '10.91s', wind: '+1.1', flags: '' },
    ],
    fieldPlacings: [],
    verticalPlacings: { standings: [] },
  },
};

export const SAMPLE_SWIMMING_MATCH = {
  id: '',
  sport: 'Swimming',
  title: '50m Freestyle Final (SAMPLE)',
  format: 'LC 50m',
  status: 'COMPLETED',
  team1Name: 'Final Heat',
  team2Name: 'LC 50m',
  events: [],
  state: {
    course: 'LC_50M',
    presetKey: 'WA_SENIOR_LC',
    records: [{ course: 'LC 50m', swimmerName: 'T. Kavya (Sample)', timeSeconds: 26.44 }],
    results: [
      { place: 1, swimmerName: 'T. Kavya (Sample)', heat: 1, lane: 4, timeDisplay: '26.44', timingMode: 'Auto', status: 'OK' },
      { place: 2, swimmerName: 'N. Ananya (Sample)', heat: 1, lane: 5, timeDisplay: '26.91', timingMode: 'Auto', status: 'OK' },
      { place: 3, swimmerName: 'R. Divya (Sample)', heat: 1, lane: 3, timeDisplay: '27.38', timingMode: 'Auto', status: 'OK' },
    ],
  },
};

export const SAMPLE_CHESS_MATCH = {
  id: '',
  sport: 'Chess',
  title: 'A. Viswanathan vs R. Kulkarni (SAMPLE)',
  format: 'FIDE Classical Swiss',
  status: 'COMPLETED',
  team1Name: 'A. Viswanathan (Sample)',
  team2Name: 'R. Kulkarni (Sample)',
  events: [],
  state: {
    presetKey: 'FIDE_CLASSICAL_SWISS',
    result: '1 - 0',
    resultReason: 'Checkmate (SAMPLE)',
    pgn: '1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e5 ... 1-0',
  },
};

export const SAMPLE_FINALE_DATA: FinaleData = {
  sportKey: 'cricket',
  accent: '#f5c542',
  accent2: '#10b981',
  kicker: 'SAMPLE Match Result',
  winner: 'CHENNAI XI WIN!',
  tamil: 'வெற்றி!',
  result: 'Chennai XI 186/4 (20 ov) beat Marina CC 172/8 (20 ov)',
  margin: 'SAMPLE · Won by 14 runs',
  mvpName: 'Vignesh R',
  initials: 'VR',
  mvpPhotoUrl: ORIGINAL_SAMPLE_CREST_URL,
  mvpMeta: 'Chennai XI • All-rounder (SAMPLE)',
  mvpHeadline: '48* (24) with the bat • 3/28 with the ball',
  formulaVersion: 'mvp_formula_v1_proposal',
  resultStatus: 'SAMPLE',
  points: [
    { label: 'Runs (48 × 1)', calc: '48 × 1', pts: 48 },
    { label: 'Wickets (3 × 10)', calc: '3 × 10', pts: 30 },
    { label: 'Fours bonus (4 × 1)', calc: '4 × 1', pts: 4 },
    { label: 'Sixes bonus (3 × 2)', calc: '3 × 2', pts: 6 },
  ],
  sections: [
    {
      title: 'Chennai XI Batting (186/4)',
      rows: [
        ['Arjun S', '64 (38) · 6×4 · 3×6'],
        ['Vignesh R*', '48* (24) · 4×4 · 3×6'],
        ['Karthik M', '28 (21) · 3×4 · 1×6'],
      ],
    },
    {
      title: 'Chennai XI Bowling',
      rows: [
        ['Vignesh R', '4-0-28-3'],
        ['Bala V', '4-0-34-2'],
      ],
    },
  ],
  confetti: ['#f5c542', '#10b981', '#22d3ee', '#ffffff'],
};

export const SAMPLE_TOURNAMENT = {
  id: '',
  slug: 'sample-chennai-cup',
  name: 'Chennai Summer Cup (SAMPLE)',
  sport: 'Cricket',
  city: 'Chennai',
  venue: 'Marina Ground',
  format: 'T20 Knockout',
  startDate: '2026-01-18',
  entryFee: '₹1,500',
  prizePool: 'SAMPLE Trophy',
  status: 'COMPLETED',
  celebration: {
    championTeam: 'Chennai XI',
    runnerUpTeam: 'Marina CC',
    mvpName: 'Vignesh R (Sample)',
  },
  fixtures: [
    { team1Name: 'Chennai XI', team2Name: 'Marina CC', team1Score: '186/4', team2Score: '172/8', status: 'COMPLETED', venue: 'Marina Ground', timeLabel: 'Final' },
    { team1Name: 'T. Nagar Titans', team2Name: 'Adyar Raiders', team1Score: '164/6', team2Score: '151/9', status: 'COMPLETED', venue: 'Nandanam Ground', timeLabel: 'SF 2' },
  ],
};

export type ScorecardModelId =
  | 'result'
  | 'innings'
  | 'mvp'
  | 'finale'
  | 'milestone'
  | 'playing-xi'
  | 'toss'
  | 'series'
  | 'passport';

export interface ScorecardModelMeta {
  id: ScorecardModelId;
  label: string;
  labelTa: string;
  engine: string;
  defaultSize: 'portrait' | 'square' | 'story';
  badge: string;
}

export const SCORECARD_MODELS_9: ScorecardModelMeta[] = [
  { id: 'result', label: 'Result Poster', labelTa: 'முடிவு போஸ்டர்', engine: 'kit/poster.ts', defaultSize: 'portrait', badge: 'MODEL 01' },
  { id: 'innings', label: 'Innings Scorecard', labelTa: 'இன்னிங்ஸ் கார்டு', engine: 'ScorecardExportBar', defaultSize: 'portrait', badge: 'MODEL 02' },
  { id: 'mvp', label: 'MVP Player Card', labelTa: 'ஆட்டநாயகன் கார்டு', engine: 'kit/poster.ts + MvpRaceCard', defaultSize: 'portrait', badge: 'MODEL 03' },
  { id: 'finale', label: 'After-Match Finale', labelTa: 'போட்டி முடிவு விழா', engine: 'AfterMatchFinaleModal', defaultSize: 'portrait', badge: 'MODEL 04' },
  { id: 'milestone', label: 'Milestone Poster', labelTa: 'மைல்கல் போஸ்டர்', engine: 'kit/poster.ts', defaultSize: 'portrait', badge: 'MODEL 05' },
  { id: 'playing-xi', label: 'Playing XI Poster', labelTa: 'விளையாடும் XI', engine: 'kit/poster.ts', defaultSize: 'portrait', badge: 'MODEL 06' },
  { id: 'toss', label: 'Toss Poster', labelTa: 'டாஸ் போஸ்டர்', engine: 'kit/poster.ts', defaultSize: 'square', badge: 'MODEL 07' },
  { id: 'series', label: 'Series & Tournament', labelTa: 'தொடர் போஸ்டர்', engine: 'TournamentPosterStudio', defaultSize: 'story', badge: 'MODEL 08' },
  { id: 'passport', label: 'WhatsApp 9:16 & Passport', labelTa: 'பாஸ்போர்ட் 9:16', engine: 'kit/poster.ts', defaultSize: 'story', badge: 'MODEL 09' },
];

export function buildPosterDataForModel(
  modelId: ScorecardModelId,
  opts: {
    lang: 'en' | 'ta';
    avatarUrl: string;
    iconLabel: string;
    mvpRuns: number;
    mvpWickets: number;
    mvpTotal: number;
  }
): PosterData {
  const ta = opts.lang === 'ta';
  const baseHandle = 'sports-ghuru.app/app';
  const footer = ta
    ? 'SAMPLE · Sports Ghuru · /app'
    : 'SAMPLE DEMO · Sports Ghuru · /app';

  switch (modelId) {
    case 'result':
      return {
        title: ta ? 'சென்னை XI வெற்றி!' : 'Chennai XI Win by 14 Runs',
        subtitle: ta ? 'SAMPLE · T20 இறுதிப் போட்டி' : 'SAMPLE · T20 Match Result · Marina Ground',
        playerName: 'Chennai XI vs Marina CC',
        avatarUrl: opts.avatarUrl,
        iconLabel: opts.iconLabel,
        teamName: 'Chennai XI',
        teamColour: '#10b981',
        scoreLine: '186/4 (20) vs 172/8 (20)',
        stats: [
          { label: ta ? 'அதிக ரன்' : 'Top Scorer', value: 'Arjun 64(38)' },
          { label: ta ? 'சிறந்த பந்து' : 'Best Bowl', value: 'Vignesh 3/28' },
          { label: 'MVP', value: `${opts.mvpTotal} pts` },
        ],
        badges: ['SAMPLE', ta ? 'அதிகாரப்பூர்வ வடிவம்' : 'OFFICIAL FORMAT', '1080×1350'],
        handle: baseHandle,
        footer,
      };
    case 'mvp':
      return {
        title: ta ? 'ஆட்டநாயகன் (MVP)' : 'Player of the Match',
        subtitle: ta ? 'வெளிப்படையான புள்ளிகள்' : 'Transparent Points Breakdown (SAMPLE)',
        playerName: 'Vignesh R (Sample)',
        avatarUrl: opts.avatarUrl,
        iconLabel: opts.iconLabel,
        teamName: 'Chennai XI',
        teamColour: '#f5c542',
        scoreLine: `${opts.mvpTotal} MVP PTS`,
        stats: [
          { label: ta ? 'ரன்கள் (×1)' : 'Runs (×1)', value: `${opts.mvpRuns} pts` },
          { label: ta ? 'விக்கெட் (×10)' : 'Wickets (×10)', value: `${opts.mvpWickets * 10} pts` },
          { label: ta ? 'மொத்தம்' : 'Exact Sum', value: `${opts.mvpTotal} pts` },
        ],
        badges: ['SAMPLE', '1 RUN = 1 PT', '1 WKT = 10 PTS'],
        handle: baseHandle,
        footer,
      };
    case 'milestone':
      return {
        title: ta ? 'அரை சதம்! 64 (38)' : 'FIFTY! 64 (38) · 6×4 · 3×6',
        subtitle: ta ? 'மைல்கல் கொண்டாட்டம்' : 'Milestone Celebration Card (SAMPLE)',
        playerName: 'Arjun S (Sample)',
        avatarUrl: opts.avatarUrl,
        iconLabel: opts.iconLabel,
        teamName: 'Chennai XI',
        teamColour: '#06b6d4',
        scoreLine: 'SR 168.4',
        stats: [
          { label: ta ? 'ரன்கள்' : 'Runs', value: '64' },
          { label: '4s / 6s', value: '6 / 3' },
          { label: ta ? 'பந்துகள்' : 'Balls', value: '38' },
        ],
        badges: ['SAMPLE', 'MILESTONE', 'SUPER KNOCK'],
        handle: baseHandle,
        footer,
      };
    case 'playing-xi':
      return {
        title: ta ? 'விளையாடும் XI உறுதி' : 'Playing XI Confirmed',
        subtitle: ta ? 'Chennai XI vs Marina CC (SAMPLE)' : 'Chennai XI Squad Sheet · Toss Ready (SAMPLE)',
        playerName: 'Chennai XI Squad',
        avatarUrl: opts.avatarUrl,
        iconLabel: opts.iconLabel,
        teamName: 'Chennai XI',
        teamColour: '#2563eb',
        scoreLine: '11 Starters + 2 Subs',
        stats: [
          { label: 'Opener', value: 'Arjun / Karthik' },
          { label: 'All-Round', value: 'Vignesh / Bala' },
          { label: 'WK / Capt', value: 'Dinesh (C)' },
        ],
        badges: ['SAMPLE', 'LINEUP LOCKED', 'T20'],
        handle: baseHandle,
        footer,
      };
    case 'toss':
      return {
        title: ta ? 'டாஸ் வென்றது Chennai XI' : 'Chennai XI Won the Toss',
        subtitle: ta ? 'முதலில் பேட்டிங் தேர்வு (SAMPLE)' : 'Elected to Bat First · Marina Ground (SAMPLE)',
        playerName: 'Coin Toss Ceremony',
        avatarUrl: opts.avatarUrl,
        iconLabel: opts.iconLabel,
        teamName: 'Chennai XI',
        teamColour: '#f5c542',
        scoreLine: 'CALL: HEADS · RESULT: HEADS',
        stats: [
          { label: ta ? 'முடிவு' : 'Decision', value: ta ? 'பேட்டிங்' : 'BAT FIRST' },
          { label: ta ? 'ஓவர்' : 'Format', value: '20 Overs' },
        ],
        badges: ['SAMPLE', 'VERIFIED TOSS', 'SG-DEMO'],
        handle: baseHandle,
        footer,
      };
    case 'passport':
    default:
      return {
        title: ta ? 'விளையாட்டு பாஸ்போர்ட்' : 'Athlete Passport Card',
        subtitle: ta ? 'உங்கள் அவதார் · 9:16 (SAMPLE)' : 'Create Your Avatar Preview · 9:16 Status (SAMPLE)',
        playerName: 'Vignesh R (Sample)',
        avatarUrl: opts.avatarUrl,
        iconLabel: opts.iconLabel,
        teamName: 'Chennai · All-Rounder',
        teamColour: '#10b981',
        scoreLine: 'CRICKET · KABADDI · CHENNAI',
        stats: [
          { label: 'Matches', value: 'Sample' },
          { label: 'MVP Pts', value: `${opts.mvpTotal}` },
          { label: 'Avatar', value: opts.iconLabel },
        ],
        badges: ['SAMPLE', '9:16 STATUS', 'YOUR AVATAR'],
        handle: baseHandle,
        footer,
      };
  }
}
