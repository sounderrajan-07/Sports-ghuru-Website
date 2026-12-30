/**
 * Sports Ghuru animation registry — all 136 animations.
 * core.cricket 5 · sport.moment 33 · after.match 3 · signature 74
 * clock 7 · attention 10 · profile.avatar 4  =  136
 */
import type {
  AnimationBeat,
  AnimationCategory,
  AnimationEntry,
  HeroKind,
} from './types';

type Palette = readonly [primary: string, secondary: string, accent: string];

const CRI: Palette = ['#0B3D91', '#00C2FF', '#FFC400']; // cricket blue/cyan/gold
const KAB: Palette = ['#E65100', '#FF8F00', '#FFD54F']; // kabaddi orange
const FOO: Palette = ['#0B6E2F', '#00C853', '#F5FF5C']; // football green
const BAD: Palette = ['#5E35B1', '#B388FF', '#69F0AE']; // badminton violet
const VOL: Palette = ['#00695C', '#26A69A', '#FFEE58']; // volleyball teal
const BAS: Palette = ['#D84315', '#FF7043', '#263238']; // basketball orange
const TEN: Palette = ['#33691E', '#AEEA00', '#FFFFFF']; // tennis lime
const TT: Palette = ['#AD1457', '#EC407A', '#FFD54F']; // table tennis pink
const HOC: Palette = ['#01579B', '#29B6F6', '#FF7043']; // hockey sky
const ATH: Palette = ['#8D6E00', '#FFC400', '#FFF8E1']; // athletics gold
const SWI: Palette = ['#006064', '#00E5FF', '#E0F7FA']; // swimming aqua
const CHE: Palette = ['#3E2723', '#8D6E63', '#FFD54F']; // chess wood/gold
const FAN: Palette = ['#880E4F', '#F500A5', '#FFEA00']; // fans magenta
const ATT: Palette = ['#311B92', '#7C4DFF', '#FF9100']; // attention violet/orange
const AVA: Palette = ['#004D40', '#00BFA5', '#FFD740']; // avatar emerald

function beatsFor(durationMs: number, poster: boolean, nameEn: string): AnimationBeat[] {
  const anticipation = Math.round(durationMs * 0.18);
  const impact = Math.round(durationMs * 0.32);
  const settle = Math.round(durationMs * 0.28);
  const share = Math.round(durationMs * (poster ? 0.14 : 0.06));
  const exit = durationMs - anticipation - impact - settle - share;
  return [
    { phase: 'anticipation', ms: anticipation, note: `Hero winds up, arena dims for ${nameEn}` },
    { phase: 'impact', ms: impact, note: 'Hero bursts full-screen, headline slams in' },
    { phase: 'settle', ms: settle, note: 'Player name, team and score line settle under hero' },
    { phase: 'share', ms: share, note: poster ? 'Poster frame holds, share button pulses' : 'Share affordance fades in' },
    { phase: 'exit', ms: exit, note: 'Hero shrinks back into the score UI' },
  ];
}

/** Compact entry builder; beats are generated from the duration. */
function e(
  id: string,
  nameEn: string,
  nameTa: string,
  category: AnimationCategory,
  subcategory: string,
  trigger: string,
  durationMs: number,
  hero: HeroKind,
  palette: Palette,
  priority: 1 | 2 | 3,
  major: boolean,
  poster: boolean,
): AnimationEntry {
  return {
    id,
    nameEn,
    nameTa,
    category,
    subcategory,
    trigger,
    durationMs,
    hero,
    colors: { primary: palette[0], secondary: palette[1], accent: palette[2] },
    priority,
    major,
    poster,
    beats: beatsFor(durationMs, poster, nameEn),
  };
}

export const ANIMATION_REGISTRY: AnimationEntry[] = [
  // ---- core.cricket (5) -------------------------------------------------
  e('core.cricket.six', 'SIX', 'சிக்ஸர்', 'core.cricket', 'cricket', 'Batter hits a six', 2600, 'cricket-ball', CRI, 1, true, true),
  e('core.cricket.four', 'FOUR', 'ஃபோர்', 'core.cricket', 'cricket', 'Batter hits a four', 2200, 'bat', CRI, 1, false, false),
  e('core.cricket.wicket', 'WICKET', 'விக்கெட்', 'core.cricket', 'cricket', 'A wicket falls', 2600, 'stumps', CRI, 1, true, true),
  e('core.cricket.fifty', 'FIFTY', 'ஐம்பது', 'core.cricket', 'cricket', 'Batter reaches 50 runs', 3000, 'star', CRI, 1, true, true),
  e('core.cricket.coin-toss', 'Coin Toss', 'நாணயச் சுண்டல்', 'core.cricket', 'cricket', 'Match toss begins', 3200, 'coin', CRI, 1, true, false),

  // ---- sport.moment (33) ------------------------------------------------
  e('sport.moment.kabaddi.super-raid', 'Super Raid', 'சூப்பர் ரெய்டு', 'sport.moment', 'kabaddi', 'Raider scores 3+ points in one raid', 2600, 'raider', KAB, 1, true, true),
  e('sport.moment.kabaddi.super-tackle', 'Super Tackle', 'சூப்பர் டேக்கிள்', 'sport.moment', 'kabaddi', 'Defence tackles with 3 or fewer defenders', 2600, 'shield', KAB, 1, true, true),
  e('sport.moment.kabaddi.all-out', 'All Out', 'ஆல் அவுட்', 'sport.moment', 'kabaddi', 'Entire opposing team is out', 3000, 'flame', KAB, 1, true, true),
  e('sport.moment.football.goal', 'Goal', 'கோல்', 'sport.moment', 'football', 'A goal is scored', 2800, 'football', FOO, 1, true, true),
  e('sport.moment.football.hat-trick', 'Hat-trick', 'ஹாட்ரிக்', 'sport.moment', 'football', 'Player scores third goal of the match', 3200, 'boot', FOO, 1, true, true),
  e('sport.moment.football.saved', 'Saved', 'சேவ்', 'sport.moment', 'football', 'Goalkeeper saves a shot on target', 2200, 'glove', FOO, 2, false, false),
  e('sport.moment.badminton.smash', 'Smash', 'ஸ்மாஷ்', 'sport.moment', 'badminton', 'Winning smash lands', 2000, 'shuttle', BAD, 2, false, false),
  e('sport.moment.badminton.match-point', 'Match Point', 'மேட்ச் பாயிண்ட்', 'sport.moment', 'badminton', 'Player reaches match point', 2400, 'shuttle', BAD, 1, true, false),
  e('sport.moment.badminton.comeback', 'Comeback', 'கம்பேக்', 'sport.moment', 'badminton', 'Player wins game after trailing by 5+', 3000, 'flame', BAD, 2, true, true),
  e('sport.moment.volleyball.super-spike', 'Super Spike', 'சூப்பர் ஸ்பைக்', 'sport.moment', 'volleyball', 'Spike wins the rally outright', 2200, 'volleyball', VOL, 2, false, false),
  e('sport.moment.volleyball.ace', 'Ace', 'ஏஸ்', 'sport.moment', 'volleyball', 'Serve wins the point untouched', 2200, 'volleyball', VOL, 2, false, false),
  e('sport.moment.volleyball.block', 'Block', 'பிளாக்', 'sport.moment', 'volleyball', 'Block wins the rally', 2200, 'shield', VOL, 2, false, false),
  e('sport.moment.basketball.slam-dunk', 'Slam Dunk', 'ஸ்லாம் டங்க்', 'sport.moment', 'basketball', 'Player dunks the ball', 2600, 'basketball', BAS, 1, true, true),
  e('sport.moment.basketball.three-pointer', '3-Pointer', 'மூன்று புள்ளி', 'sport.moment', 'basketball', 'Three-point shot goes in', 2200, 'basketball', BAS, 2, false, false),
  e('sport.moment.basketball.buzzer-beater', 'Buzzer Beater', 'பஸ்ஸர் பீட்டர்', 'sport.moment', 'basketball', 'Shot beats the buzzer to win/tie', 3200, 'clock', BAS, 1, true, true),
  e('sport.moment.tennis.ace', 'Ace', 'ஏஸ்', 'sport.moment', 'tennis', 'Serve wins the point untouched', 2000, 'tennis-ball', TEN, 2, false, false),
  e('sport.moment.tennis.break', 'Break', 'பிரேக்', 'sport.moment', 'tennis', 'Returner breaks serve', 2400, 'tennis-ball', TEN, 2, true, false),
  e('sport.moment.tennis.match-point', 'Match Point', 'மேட்ச் பாயிண்ட்', 'sport.moment', 'tennis', 'Player reaches match point', 2400, 'star', TEN, 1, true, false),
  e('sport.moment.table-tennis.smash', 'Smash', 'ஸ்மாஷ்', 'sport.moment', 'table-tennis', 'Winning smash lands', 1800, 'tt-bat', TT, 2, false, false),
  e('sport.moment.table-tennis.deuce', 'Deuce', 'டியூஸ்', 'sport.moment', 'table-tennis', 'Score reaches deuce', 2000, 'tt-bat', TT, 3, false, false),
  e('sport.moment.table-tennis.match-point', 'Match Point', 'மேட்ச் பாயிண்ட்', 'sport.moment', 'table-tennis', 'Player reaches match point', 2200, 'star', TT, 2, true, false),
  e('sport.moment.hockey.goal', 'Goal', 'கோல்', 'sport.moment', 'hockey', 'A goal is scored', 2600, 'hockey', HOC, 1, true, true),
  e('sport.moment.hockey.hat-trick', 'Hat-trick', 'ஹாட்ரிக்', 'sport.moment', 'hockey', 'Player scores third goal of the match', 3000, 'hockey', HOC, 1, true, true),
  e('sport.moment.hockey.saved', 'Saved', 'சேவ்', 'sport.moment', 'hockey', 'Goalkeeper saves a shot on target', 2200, 'glove', HOC, 2, false, false),
  e('sport.moment.athletics.gold', 'Gold', 'தங்கம்', 'sport.moment', 'athletics', 'Athlete wins gold', 3200, 'medal', ATH, 1, true, true),
  e('sport.moment.athletics.new-record', 'New Record', 'புதிய சாதனை', 'sport.moment', 'athletics', 'Meet / personal record is broken', 3200, 'star', ATH, 1, true, true),
  e('sport.moment.athletics.photo-finish', 'Photo Finish', 'போட்டோ ஃபினிஷ்', 'sport.moment', 'athletics', 'Finish decided by photo, margin under 0.1s', 2800, 'clock', ATH, 2, true, true),
  e('sport.moment.swimming.gold', 'Gold', 'தங்கம்', 'sport.moment', 'swimming', 'Swimmer wins gold', 3200, 'medal', SWI, 1, true, true),
  e('sport.moment.swimming.new-record', 'New Record', 'புதிய சாதனை', 'sport.moment', 'swimming', 'Meet / personal record is broken', 3200, 'wave', SWI, 1, true, true),
  e('sport.moment.swimming.final-touch', 'Final Touch', 'இறுதித் தொடுதல்', 'sport.moment', 'swimming', 'Winner touches the wall first', 2400, 'wave', SWI, 2, true, false),
  e('sport.moment.chess.checkmate', 'Checkmate', 'செக்மேட்', 'sport.moment', 'chess', 'Game ends in checkmate', 3000, 'knight', CHE, 1, true, true),
  e('sport.moment.chess.check', 'Check', 'செக்', 'sport.moment', 'chess', 'King is put in check', 1800, 'knight', CHE, 3, false, false),
  e('sport.moment.chess.brilliant-move', 'Brilliant Move', 'அபார நகர்வு', 'sport.moment', 'chess', 'Engine flags a brilliant move', 2600, 'star', CHE, 2, true, true),

  // ---- after.match (3) --------------------------------------------------
  e('after.match.match-win', 'Match Win', 'போட்டி வெற்றி', 'after.match', 'result', 'Match result is confirmed', 3500, 'trophy', CRI, 1, true, true),
  e('after.match.mvp-reveal', 'MVP Reveal', 'எம்விபி வெளிப்பாடு', 'after.match', 'result', 'MVP of the match is revealed', 3500, 'crown', ATH, 1, true, true),
  e('after.match.scorecard-poster', 'Scorecard Poster', 'ஸ்கோர்கார்ட் போஸ்டர்', 'after.match', 'result', 'Scorecard poster is generated for sharing', 2800, 'star', CRI, 1, true, true),

  // ---- signature: cricket (18) ------------------------------------------
  e('signature.cricket.speed-ball-intro', 'Speed Ball Intro', 'ஸ்பீட் பால் அறிமுகம்', 'signature', 'cricket', 'Match / innings intro plays', 2800, 'cricket-ball', CRI, 1, true, false),
  e('signature.cricket.century', 'Century', 'சதம்', 'signature', 'cricket', 'Batter reaches 100 runs', 3500, 'bat', CRI, 1, true, true),
  e('signature.cricket.hat-trick', 'Hat-trick', 'ஹாட்ரிக்', 'signature', 'cricket', 'Bowler takes wickets on 3 straight balls', 3200, 'cricket-ball-white', CRI, 1, true, true),
  e('signature.cricket.super-over', 'Super Over', 'சூப்பர் ஓவர்', 'signature', 'cricket', 'Match tied, super over begins', 3200, 'flame', CRI, 1, true, false),
  e('signature.cricket.five-wicket-haul', '5-Wicket Haul', 'ஐந்து விக்கெட் சாதனை', 'signature', 'cricket', 'Bowler takes 5 wickets in an innings', 3300, 'stumps', CRI, 1, true, true),
  e('signature.cricket.three-wicket-haul', '3-Wicket Haul', 'மூன்று விக்கெட் சாதனை', 'signature', 'cricket', 'Bowler takes 3 wickets in an innings', 2800, 'stumps', CRI, 2, true, true),
  e('signature.cricket.orange-cap', 'Orange Cap', 'ஆரஞ்சு தொப்பி', 'signature', 'cricket', 'Player becomes tournament top run-scorer', 3000, 'cap', KAB, 2, true, true),
  e('signature.cricket.purple-cap', 'Purple Cap', 'ஊதா தொப்பி', 'signature', 'cricket', 'Player becomes tournament top wicket-taker', 3000, 'cap', BAD, 2, true, true),
  e('signature.cricket.fastest-fifty', 'Fastest Fifty', 'வேகமான ஐம்பது', 'signature', 'cricket', 'Fifty reached in 20 balls or fewer', 3000, 'flame', CRI, 2, true, true),
  e('signature.cricket.six-sixes', 'Six Sixes', 'ஆறு சிக்ஸர்கள்', 'signature', 'cricket', 'Six sixes hit in one over', 3500, 'cricket-ball', CRI, 1, true, true),
  e('signature.cricket.maiden-over', 'Maiden Over', 'மெய்டன் ஓவர்', 'signature', 'cricket', 'Over completed with zero runs', 2400, 'cricket-ball-white', CRI, 2, false, false),
  e('signature.cricket.super-catch', 'Super Catch', 'சூப்பர் கேட்ச்', 'signature', 'cricket', 'Fielder takes a marked spectacular catch', 2800, 'glove', CRI, 2, true, true),
  e('signature.cricket.direct-hit', 'Direct Hit', 'நேரடி அடி', 'signature', 'cricket', 'Run-out by direct hit', 2600, 'stumps', CRI, 2, true, false),
  e('signature.cricket.yorker', 'Yorker', 'யார்க்கர்', 'signature', 'cricket', 'Wicket falls to a yorker', 2400, 'cricket-ball', CRI, 3, false, false),
  e('signature.cricket.hundred-partnership', '100 Partnership', 'நூறு பார்ட்னர்ஷிப்', 'signature', 'cricket', 'Partnership reaches 100 runs', 3000, 'star', CRI, 2, true, true),
  e('signature.cricket.debut-cap', 'Debut Cap', 'அறிமுகத் தொப்பி', 'signature', 'cricket', 'Player makes team debut', 3000, 'cap', CRI, 2, true, true),
  e('signature.cricket.fair-play', 'Fair Play', 'நேர்மையான ஆட்டம்', 'signature', 'cricket', 'Fair-play award / moment is marked', 2600, 'heart', CRI, 3, false, true),
  e('signature.cricket.ice-finisher', 'Ice Finisher', 'ஐஸ் ஃபினிஷர்', 'signature', 'cricket', 'Chase finished calmly in final over', 3200, 'crown', CRI, 2, true, true),

  // ---- signature: kabaddi (9) -------------------------------------------
  e('signature.kabaddi.super-10', 'Super 10', 'சூப்பர் 10', 'signature', 'kabaddi', 'Raider reaches 10 raid points', 3200, 'raider', KAB, 1, true, true),
  e('signature.kabaddi.high-5', 'High 5', 'ஹை 5', 'signature', 'kabaddi', 'Defender reaches 5 tackle points', 3200, 'shield', KAB, 1, true, true),
  e('signature.kabaddi.all-out', 'All Out', 'ஆல் அவுட்', 'signature', 'kabaddi', 'Entire opposing team is out (signature cut)', 3200, 'flame', KAB, 1, true, true),
  e('signature.kabaddi.super-tackle', 'Super Tackle', 'சூப்பர் டேக்கிள்', 'signature', 'kabaddi', 'Super tackle completed (signature cut)', 3000, 'shield', KAB, 2, true, true),
  e('signature.kabaddi.do-or-die', 'Do-or-Die', 'செய் அல்லது செத்து மடி', 'signature', 'kabaddi', 'Do-or-die raid begins', 2600, 'clock', KAB, 2, true, false),
  e('signature.kabaddi.bonus-point', 'Bonus Point', 'போனஸ் புள்ளி', 'signature', 'kabaddi', 'Raider takes the bonus point', 2200, 'star', KAB, 3, false, false),
  e('signature.kabaddi.ankle-hold', 'Ankle Hold', 'கணுக்கால் பிடி', 'signature', 'kabaddi', 'Tackle completed with an ankle hold', 2600, 'raider', KAB, 2, false, true),
  e('signature.kabaddi.raid-master', 'Raid Master', 'ரெய்டு மாஸ்டர்', 'signature', 'kabaddi', 'Raider tops tournament raid points', 3000, 'crown', KAB, 2, true, true),
  e('signature.kabaddi.defence-wall', 'Defence Wall', 'பாதுகாப்புச் சுவர்', 'signature', 'kabaddi', 'Team concedes no raid point in 5 raids', 2800, 'shield', KAB, 3, false, true),

  // ---- signature: football (9) ------------------------------------------
  e('signature.football.golden-boot', 'Golden Boot', 'தங்கக் காலணி', 'signature', 'football', 'Player becomes tournament top scorer', 3200, 'boot', ATH, 1, true, true),
  e('signature.football.clean-sheet', 'Clean Sheet', 'கிளீன் ஷீட்', 'signature', 'football', 'Goalkeeper finishes match without conceding', 2800, 'glove', FOO, 2, true, true),
  e('signature.football.bicycle-kick', 'Bicycle Kick', 'பைசைக்கிள் கிக்', 'signature', 'football', 'Goal scored with a bicycle kick', 3200, 'football', FOO, 1, true, true),
  e('signature.football.penalty-hero', 'Penalty Hero', 'பெனால்டி ஹீரோ', 'signature', 'football', 'Goalkeeper saves a penalty', 3000, 'glove', FOO, 1, true, true),
  e('signature.football.free-kick', 'Free Kick', 'ஃப்ரீ கிக்', 'signature', 'football', 'Goal scored directly from a free kick', 3000, 'football', FOO, 2, true, true),
  e('signature.football.assist-king', 'Assist King', 'அசிஸ்ட் கிங்', 'signature', 'football', 'Player becomes tournament top assist maker', 3000, 'crown', FOO, 2, true, true),
  e('signature.football.ninety-plus-winner', '90+ Winner', '90+ வெற்றி கோல்', 'signature', 'football', 'Winning goal scored in stoppage time', 3400, 'clock', FOO, 1, true, true),
  e('signature.football.derby-day', 'Derby Day', 'டெர்பி நாள்', 'signature', 'football', 'Derby match intro plays', 3000, 'flame', FOO, 2, true, false),
  e('signature.football.golden-glove', 'Golden Glove', 'தங்கக் கையுறை', 'signature', 'football', 'Goalkeeper tops tournament clean sheets', 3200, 'glove', ATH, 2, true, true),

  // ---- signature: racket (9) --------------------------------------------
  e('signature.racket.match-point', 'Match Point', 'மேட்ச் பாயிண்ட்', 'signature', 'racket', 'Match point reached (racket sports)', 2600, 'shuttle', BAD, 1, true, false),
  e('signature.racket.smash-king', 'Smash King', 'ஸ்மாஷ் கிங்', 'signature', 'racket', 'Player tops tournament smash winners', 3000, 'crown', BAD, 2, true, true),
  e('signature.racket.rally-master', 'Rally Master', 'ராலி மாஸ்டர்', 'signature', 'racket', 'Rally of 30+ shots is won', 2800, 'shuttle', BAD, 2, true, true),
  e('signature.racket.game-point', 'Game Point', 'கேம் பாயிண்ட்', 'signature', 'racket', 'Game point reached', 2200, 'star', BAD, 3, false, false),
  e('signature.racket.ace-machine', 'Ace Machine', 'ஏஸ் மெஷின்', 'signature', 'racket', 'Player serves 5th ace of the match', 2600, 'tennis-ball', TEN, 2, false, true),
  e('signature.racket.break-back', 'Break Back', 'பிரேக் பேக்', 'signature', 'racket', 'Player breaks back immediately after being broken', 2600, 'tennis-ball', TEN, 3, true, false),
  e('signature.racket.tiebreak', 'Tiebreak', 'டைபிரேக்', 'signature', 'racket', 'Set goes to a tiebreak', 2800, 'clock', TEN, 2, true, false),
  e('signature.racket.spin-master', 'Spin Master', 'ஸ்பின் மாஸ்டர்', 'signature', 'racket', 'Winning spin shot is marked', 2400, 'tt-bat', TT, 3, false, true),
  e('signature.racket.deuce-king', 'Deuce King', 'டியூஸ் கிங்', 'signature', 'racket', 'Player wins 3rd straight deuce game', 2600, 'crown', TT, 3, false, true),

  // ---- signature: court (10) --------------------------------------------
  e('signature.court.monster-block', 'Monster Block', 'மான்ஸ்டர் பிளாக்', 'signature', 'court', 'Block wins rally against a full spike', 2800, 'shield', VOL, 2, true, true),
  e('signature.court.ace-streak', 'Ace Streak', 'ஏஸ் தொடர்', 'signature', 'court', '3 aces served in a row', 2800, 'volleyball', VOL, 2, true, true),
  e('signature.court.set-point', 'Set Point', 'செட் பாயிண்ட்', 'signature', 'court', 'Set point reached', 2400, 'star', VOL, 2, true, false),
  e('signature.court.triple-double', 'Triple Double', 'டிரிபிள் டபுள்', 'signature', 'court', 'Player hits double digits in 3 stat lines', 3200, 'basketball', BAS, 1, true, true),
  e('signature.court.clutch-shot', 'Clutch Shot', 'கிளட்ச் ஷாட்', 'signature', 'court', 'Go-ahead shot in final minute', 3000, 'basketball', BAS, 1, true, true),
  e('signature.court.alley-oop', 'Alley-Oop', 'அல்லி-ஊப்', 'signature', 'court', 'Alley-oop dunk completed', 3000, 'basketball', BAS, 2, true, true),
  e('signature.court.season-mvp', 'Season MVP', 'சீசன் எம்விபி', 'signature', 'court', 'Season MVP is announced', 3500, 'crown', BAS, 1, true, true),
  e('signature.court.penalty-corner', 'Penalty Corner', 'பெனால்டி கார்னர்', 'signature', 'court', 'Penalty corner awarded / converted', 2600, 'hockey', HOC, 2, true, false),
  e('signature.court.stick-wizard', 'Stick Wizard', 'ஸ்டிக் விசார்ட்', 'signature', 'court', 'Solo dribble beats 3+ defenders', 2800, 'hockey', HOC, 3, false, true),
  e('signature.court.wall-keeper', 'Wall Keeper', 'சுவர் கீப்பர்', 'signature', 'court', 'Goalkeeper makes 10th save of match', 3000, 'glove', HOC, 2, true, true),

  // ---- signature: speed (5) ---------------------------------------------
  e('signature.speed.gold-rush', 'Gold Rush', 'தங்க வேட்டை', 'signature', 'speed', 'Gold medal won (signature cut)', 3300, 'medal', ATH, 1, true, true),
  e('signature.speed.personal-best', 'Personal Best', 'தனிப்பட்ட சிறந்தது', 'signature', 'speed', 'Athlete beats personal best', 3000, 'star', ATH, 2, true, true),
  e('signature.speed.javelin-king', 'Javelin King', 'ஈட்டி மன்னன்', 'signature', 'speed', 'Winning javelin throw lands', 3000, 'crown', ATH, 2, true, true),
  e('signature.speed.splash-gold', 'Splash Gold', 'ஸ்பிளாஷ் தங்கம்', 'signature', 'speed', 'Swimming gold won (signature cut)', 3300, 'wave', SWI, 1, true, true),
  e('signature.speed.butterfly', 'Butterfly', 'பட்டர்ஃபிளை', 'signature', 'speed', 'Butterfly final is won', 3000, 'wave', SWI, 2, true, true),

  // ---- signature: chess (3) ---------------------------------------------
  e('signature.chess.checkmate', 'Checkmate', 'செக்மேட்', 'signature', 'chess', 'Checkmate delivered (signature cut)', 3200, 'knight', CHE, 1, true, true),
  e('signature.chess.brilliant-move', 'Brilliant Move', 'அபார நகர்வு', 'signature', 'chess', 'Brilliant move flagged (signature cut)', 3000, 'star', CHE, 2, true, true),
  e('signature.chess.blitz-king', 'Blitz King', 'பிளிட்ஸ் கிங்', 'signature', 'chess', 'Blitz tournament is won', 3200, 'crown', CHE, 2, true, true),

  // ---- signature: fans (11) ---------------------------------------------
  e('signature.fans.on-fire', 'On Fire', 'தீயில்', 'signature', 'fans', 'Player / team hits a hot streak', 2600, 'flame', FAN, 2, false, true),
  e('signature.fans.level-up', 'Level Up', 'லெவல் அப்', 'signature', 'fans', 'Fan / player profile levels up', 2800, 'star', FAN, 2, true, true),
  e('signature.fans.mvp-crown', 'MVP Crown', 'எம்விபி கிரீடம்', 'signature', 'fans', 'Fan-voted MVP is crowned', 3200, 'crown', FAN, 1, true, true),
  e('signature.fans.follow-burst', 'Follow Burst', 'ஃபாலோ வெடிப்பு', 'signature', 'fans', 'Profile crosses a follower milestone', 2600, 'heart', FAN, 3, false, true),
  e('signature.fans.trophy-lift', 'Trophy Lift', 'கோப்பை தூக்கல்', 'signature', 'fans', 'Champions lift the trophy', 3500, 'trophy', ATH, 1, true, true),
  e('signature.fans.comeback', 'Comeback', 'கம்பேக்', 'signature', 'fans', 'Team wins after trailing heavily', 3200, 'flame', FAN, 1, true, true),
  e('signature.fans.fan-wave', 'Fan Wave', 'ரசிகர் அலை', 'signature', 'fans', 'Stadium / fan wave moment', 2600, 'wave', FAN, 3, false, false),
  e('signature.fans.record-broken', 'Record Broken', 'சாதனை முறியடிப்பு', 'signature', 'fans', 'Any tracked record is broken', 3300, 'star', FAN, 1, true, true),
  e('signature.fans.countdown-go', 'Countdown 3-2-1 GO', '3-2-1 GO', 'signature', 'fans', 'Match / event countdown finishes', 3000, 'clock', FAN, 2, true, false),
  e('signature.fans.ten-win-streak', '10-Win Streak', '10 வெற்றித் தொடர்', 'signature', 'fans', 'Team wins 10 matches in a row', 3200, 'flame', FAN, 1, true, true),
  e('signature.fans.dream-team', 'Dream Team', 'கனவு அணி', 'signature', 'fans', 'Dream team of the tournament is revealed', 3400, 'jersey', FAN, 2, true, true),

  // ---- clock (7) ---------------------------------------------------------
  e('clock.kabaddi-raid', 'Kabaddi Raid Clock', 'கபடி ரெய்டு கடிகாரம்', 'clock', 'kabaddi', '30s raid clock enters final 5 seconds', 2200, 'clock', KAB, 1, true, false),
  e('clock.football', 'Football Clock', 'கால்பந்து கடிகாரம்', 'clock', 'football', 'Match clock hits 90 minutes / stoppage', 2400, 'clock', FOO, 2, true, false),
  e('clock.athletics', 'Athletics Clock', 'தடகள கடிகாரம்', 'clock', 'athletics', 'Race clock stops on the winner', 2400, 'clock', ATH, 2, true, false),
  e('clock.basketball-shot', 'Basketball Shot Clock', 'கூடைப்பந்து ஷாட் கடிகாரம்', 'clock', 'basketball', 'Shot clock enters final 5 seconds', 2200, 'clock', BAS, 1, true, false),
  e('clock.chess', 'Chess Clock', 'சதுரங்க கடிகாரம்', 'clock', 'chess', 'Chess clock under 10 seconds / flag falls', 2200, 'clock', CHE, 2, true, false),
  e('clock.cricket-chase', 'Cricket Chase Clock', 'கிரிக்கெட் சேஸ் கடிகாரம்', 'clock', 'cricket', 'Chase equation tightens in final overs', 2600, 'clock', CRI, 1, true, false),
  e('clock.tennis-plus', 'Tennis+ Clock', 'டென்னிஸ்+ கடிகாரம்', 'clock', 'tennis', 'Serve clock / rally timer expires', 2000, 'clock', TEN, 3, false, false),

  // ---- attention (10) ----------------------------------------------------
  e('attention.walkout-entrance', 'Walkout Entrance', 'வாக்அவுட் நுழைவு', 'attention', 'entrance', 'Player / team walkout begins', 3400, 'jersey', ATT, 1, true, true),
  e('attention.whatsapp-status-maker', 'WhatsApp Status Maker', 'வாட்ஸ்அப் ஸ்டேட்டஸ் மேக்கர்', 'attention', 'share', 'User opens WhatsApp status maker', 2600, 'heart', ATT, 1, true, true),
  e('attention.birthday-wish', 'Birthday Wish', 'பிறந்தநாள் வாழ்த்து', 'attention', 'fans', 'Birthday of player or fan is today', 3000, 'star', FAN, 2, false, true),
  e('attention.jersey-reveal', 'Jersey Reveal', 'ஜெர்சி வெளிப்பாடு', 'attention', 'team', 'New team jersey is revealed', 3200, 'jersey', ATT, 2, true, true),
  e('attention.auction-hammer', 'Auction Hammer', 'ஏலச் சுத்தி', 'attention', 'auction', 'Player is sold at auction', 3000, 'hammer', ATH, 1, true, true),
  e('attention.last-ball-thriller', 'Last Ball Thriller', 'கடைசிப் பந்து த்ரில்லர்', 'attention', 'cricket', 'Match decided on the last ball', 3500, 'cricket-ball', CRI, 1, true, true),
  e('attention.scratch-card', 'Scratch Card', 'ஸ்கிராட்ச் கார்டு', 'attention', 'rewards', 'Reward scratch card is revealed', 2800, 'scratch', ATT, 2, false, true),
  e('attention.spin-wheel', 'Spin Wheel', 'ஸ்பின் வீல்', 'attention', 'rewards', 'Reward spin wheel lands on a prize', 3200, 'wheel', ATT, 2, false, true),
  e('attention.fan-cam-meter', 'Fan Cam Meter', 'ஃபேன் கேம் மீட்டர்', 'attention', 'fans', 'Fan cam cheer meter maxes out', 2600, 'heart', FAN, 3, false, false),
  e('attention.derby-day', 'Derby Day', 'டெர்பி நாள்', 'attention', 'rivalry', 'Derby day promo / intro plays', 3200, 'flame', ATT, 2, true, true),

  // ---- profile.avatar (4) ------------------------------------------------
  e('profile.avatar.profile-visit', 'Profile Visit', 'சுயவிவர வருகை', 'profile.avatar', 'profile', 'Someone visits the player profile', 2000, 'generic-star', AVA, 3, false, false),
  e('profile.avatar.wave', 'Wave', 'கை அசைப்பு', 'profile.avatar', 'profile', 'Avatar waves on profile open', 2000, 'wave', AVA, 2, false, false),
  e('profile.avatar.celebrate', 'Celebrate', 'கொண்டாட்டம்', 'profile.avatar', 'profile', 'Avatar celebrates a milestone', 2600, 'generic-star', AVA, 2, true, true),
  e('profile.avatar.power-up', 'Power Up', 'பவர் அப்', 'profile.avatar', 'profile', 'Avatar power / rating increases', 2600, 'flame', AVA, 2, true, true),
];

export const REGISTRY_COUNT = ANIMATION_REGISTRY.length;

export function countByCategory(): Record<AnimationCategory, number> {
  const counts: Record<AnimationCategory, number> = {
    'core.cricket': 0,
    'sport.moment': 0,
    'after.match': 0,
    signature: 0,
    clock: 0,
    attention: 0,
    'profile.avatar': 0,
  };
  for (const entry of ANIMATION_REGISTRY) counts[entry.category] += 1;
  return counts;
}

export function getAnimation(id: string): AnimationEntry | undefined {
  return ANIMATION_REGISTRY.find((entry) => entry.id === id);
}

export function animationsByCategory(category: AnimationCategory): AnimationEntry[] {
  return ANIMATION_REGISTRY.filter((entry) => entry.category === category);
}
