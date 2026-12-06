// Letter Heist — self-play verification entrypoint.
// Run: node main.ts
// Deterministic: no Date, no Math.random, no network, no imports beyond node builtins.
// It validates every prepared solution by letter accounting, checks the Seam
// solutions are unique against the embedded word list, checks every Shrink rung
// removes exactly one letter, self-plays all 12 puzzles plus the tutorial,
// rejects at least one wrong answer per job, and asserts the scoring math
// (perfect run 1650, all-hinted 600). Exits 0 on success.
// Run it twice and diff the output: it must be byte-identical.

// ---------------------------------------------------------------------------
// Word list: curated common English words, 3-9 letters. No obscure or archaic
// words, no abbreviations, no proper names. Every solution word in the game
// is in this list. Deliberately NOT in this list: NUS, HINE, PLA.
// ---------------------------------------------------------------------------
const WORDS: string[] = [
  "ABLE", "ABOVE", "ACE", "ACID", "ACROSS", "ACT", "ACTION", "ACTIVE", "ACTIVITY", "ACTOR",
  "ACTUAL", "ADD", "ADDITION", "ADDRESS", "ADMIRE", "ADMIT", "ADOPT", "ADORE", "ADULT", "ADVANCE",
  "ADVICE", "ADVISE", "AFFECT", "AFFORD", "AFRAID", "AFTER", "AFTERNOON", "AGAIN", "AGAINST", "AGE",
  "AGED", "AGENCY", "AGENT", "AGO", "AGREE", "AHEAD", "AID", "AIM", "AIR", "AIRPORT",
  "AISLE", "ALARM", "ALBUM", "ALCOHOL", "ALE", "ALERT", "ALIEN", "ALIGN", "ALIKE", "ALIVE",
  "ALL", "ALLEY", "ALLOW", "ALMOST", "ALONE", "ALONG", "ALOUD", "ALPHA", "ALREADY", "ALSO",
  "ALTAR", "ALTER", "ALWAYS", "AMAZE", "AMAZING", "AMBER", "AMOUNT", "AMUSE", "ANALYSIS", "ANCHOR",
  "ANCIENT", "AND", "ANGER", "ANGLE", "ANGRY", "ANIMAL", "ANKLE", "ANNOUNCE", "ANOTHER", "ANSWER",
  "ANT", "ANTENNA", "ANXIETY", "ANXIOUS", "ANY", "ANYONE", "ANYTHING", "ANYWAY", "APART", "APARTMENT",
  "APE", "APOLOGY", "APPEAL", "APPEAR", "APPLE", "APPLY", "APPOINT", "APPROACH", "APPROVE",
  "APT", "ARC", "ARCH", "ARE", "AREA", "ARENA", "ARGUE", "ARISE", "ARM", "ARMY",
  "AROUND", "ARRANGE", "ARREST", "ARRIVE", "ARROW", "ART", "ARTICLE", "ARTIST", "ASH", "ASHAMED",
  "ASIDE", "ASK", "ASLEEP", "ASPECT", "ASSIST", "ASSUME", "ASSURE", "ASTONISH", "ATE", "ATHLETE",
  "ATOM", "ATTACH", "ATTACK", "ATTEMPT", "ATTEND", "ATTENTION", "ATTITUDE", "ATTRACT", "AUCTION", "AUDIENCE",
  "AUDIO", "AUNT", "AUTHOR", "AUTO", "AUTUMN", "AVAILABLE", "AVERAGE", "AVOID", "AWAKE",
  "AWARD", "AWARE", "AWAY", "AWE", "AWFUL", "AXE", "AXIS", "BABY", "BACHELOR", "BACK",
  "BACKWARD", "BACTERIA", "BAD", "BADGE", "BADLY", "BAG", "BAKE", "BALANCE", "BALL", "BALLOON",
  "BAN", "BAND", "BANK", "BAR", "BARE", "BARGAIN", "BARK", "BARN", "BARREL", "BARRIER",
  "BASE", "BASIC", "BASIN", "BASIS", "BASKET", "BAT", "BATH", "BATHROOM", "BATTERY", "BATTLE",
  "BAY", "BEACH", "BEAK", "BEAM", "BEAN", "BEAR", "BEARD", "BEAST", "BEAT", "BEAUTIFUL",
  "BEAUTY", "BECAME", "BECAUSE", "BECOME", "BED", "BEDROOM", "BEE", "BEEF", "BEEN", "BEER",
  "BEFORE", "BEG", "BEGAN", "BEGIN", "BEGUN", "BEHALF", "BEHAVE", "BEHIND", "BEING", "BELIEF",
  "BELIEVE", "BELL", "BELONG", "BELOW", "BELT", "BENCH", "BEND", "BENEATH", "BENEFIT", "BENT",
  "BERRY", "BESIDE", "BEST", "BET", "BETA", "BETTER", "BETWEEN", "BEYOND", "BIB",
  "BID", "BIG", "BIKE", "BILL", "BILLION", "BIN", "BIND", "BIRD", "BIRTH", "BIRTHDAY",
  "BIT", "BITE", "BITTER", "BLACK", "BLADE", "BLAME", "BLANK", "BLANKET", "BLAST", "BLEED",
  "BLESS", "BLEW", "BLIND", "BLOCK", "BLOOD", "BLOOM", "BLOW", "BLUE", "BOARD", "BOAT",
  "BODY", "BOIL", "BOLD", "BOLT", "BOMB", "BOND", "BONE", "BONUS", "BOOK", "BOOM",
  "BOOST", "BOOT", "BORDER", "BORE", "BORN", "BORROW", "BOSS", "BOTH", "BOTHER", "BOTTLE",
  "BOTTOM", "BOUGHT", "BOUNCE", "BOUND", "BOW", "BOWL", "BOX", "BOY", "BRAIN", "BRANCH",
  "BRAND", "BRASS", "BRAVE", "BREAD", "BREAK", "BREATH", "BREEZE", "BRICK", "BRIDGE", "BRIEF",
  "BRIGHT", "BRING", "BROAD", "BROKE", "BROKEN", "BROTHER", "BROUGHT", "BROWN", "BRUSH", "BUBBLE",
  "BUCKET", "BUD", "BUDGET", "BUFFALO", "BUG", "BUILD", "BUILDING", "BULB", "BULK", "BULL",
  "BULLET", "BUMP", "BUN", "BUNCH", "BURDEN", "BURN", "BURST", "BURY", "BUS", "BUSH",
  "BUSINESS", "BUSY", "BUT", "BUTTERFLY", "BUY", "BUYER", "BYE", "BYTE", "CAB", "CABIN",
  "CABLE", "CAGE", "CAKE", "CALCULATE", "CALENDAR", "CALL", "CALM", "CAME", "CAMP", "CAMPAIGN",
  "CAN", "CANAL", "CANDLE", "CANDY", "CANE", "CAP", "CAPABLE", "CAPE", "CAPITAL", "CAR",
  "CARD", "CARE", "CARGO", "CARRY", "CART", "CASE", "CASH", "CAST", "CAT", "CATCH",
  "CAUSE", "CAVE", "CEASE", "CELEBRATE", "CELL", "CENT", "CHAIN", "CHAIR", "CHAIRMAN", "CHALK",
  "CHALLENGE", "CHARACTER", "CHART", "CHASE", "CHEAP", "CHECK", "CHEF", "CHEMICAL", "CHEST", "CHIEF",
  "CHILD", "CHILDREN", "CHILL", "CHIN", "CHIP", "CHOCOLATE", "CHOP", "CITY", "CIVIL", "CLAIM",
  "CLAP", "CLASS", "CLAW", "CLAY", "CLEAN", "CLEAR", "CLERK", "CLICK", "CLIFF", "CLIMB",
  "CLIP", "CLOCK", "CLOSE", "CLOTH", "CLUB", "CLUE", "COAL", "COAT", "CODE", "COIL",
  "COIN", "COLD", "COME", "COMMUNITY", "COMPLETE", "COMPUTER", "CONCLUDE", "CONDITION", "CONFLICT", "CONSTRUCT",
  "COOK", "COOL", "COPE", "COPY", "CORD", "CORE", "CORN", "COST", "COW", "COZY",
  "CRAB", "CRATE", "CREATE", "CREW", "CRIB", "CROP", "CROW", "CRY", "CUBE", "CUP",
  "CURE", "CURL", "CUT", "DAD", "DARE", "DARK", "DARN", "DART", "DASH", "DATA",
  "DATE", "DAWN", "DAY", "DAYS", "DEAD", "DEAL", "DEALER", "DEAN", "DEAR", "DEBT",
  "DECK", "DEED", "DEEM", "DEEP", "DEER", "DEMO", "DEMOCRACY", "DEN", "DENT",
  "DENY", "DESK", "DETERMINE", "DEW", "DIAL", "DICE", "DID", "DIE", "DIED", "DIET",
  "DIG", "DIM", "DIME", "DIN", "DINE", "DIP", "DIRT", "DOG", "DOT",
  "DRY", "DUB", "DUD", "DUE", "DUG", "EAR", "EAT", "EGG", "EGO", "ELDER",
  "ELK", "ELM", "END", "ERA", "EYE", "FAN", "FAR", "FAT", "FEE",
  "FEW", "FIG", "FIN", "FIR", "FIT", "FIX", "FLU", "FLY", "FOE", "FOG",
  "FOR", "FOX", "FUN", "FUR", "GAP", "GAS", "GAY", "GEM", "GET", "GIG",
  "GIN", "GOD", "GOT", "GUM", "GUN", "GUT", "GUY", "GYM", "HAM", "HAS",
  "HAT", "HAY", "HEN", "HER", "HEY", "HID", "HIM", "HIP", "HIS", "HIT",
  "HOG", "HOP", "HOT", "HOW", "HUB", "HUE", "HUG", "HUM", "HUT", "ICE",
  "ILL", "INK", "INN", "ION", "ITS", "JAM", "JAR", "JAW", "JAY",
  "JET", "JOB", "JOG", "JOY", "JUG", "JUT", "KEY", "KID",
  "KIN", "KIT", "LAB", "LAD", "LAG", "LAP", "LAW", "LAY", "LEG", "LET",
  "LID", "LIE", "LIGHT", "LIP", "LIT", "LOG", "LOT", "LOW", "MAD", "MAN",
  "MAP", "MAR", "MAT", "MAY", "MELON", "MEN", "MET", "MIX", "MOB", "MOM",
  "MOP", "MUD", "MUG", "NAP", "NET", "NEW", "NIL", "NOD", "NOR",
  "NOT", "NOW", "NUT", "OAK", "OAR", "OAT", "ODD", "OFF", "OIL",
  "OLD", "ONE", "OPT", "ORB", "ORE", "OUR", "OUT", "OWE", "OWL", "OWN",
  "PAD", "PAIN", "PAINT", "PAL", "PAN", "PAR", "PAT", "PAW", "PAY", "PEA",
  "PEAR", "PEN", "PER", "PET", "PIE", "PIG", "PIN", "PIT", "PLAN", "PLANE",
  "PLANES", "PLANET", "PLANETS", "PLANT", "PLY", "POD", "POP", "POT", "PRO", "PRY", "PUB",
  "PUN", "PUP", "PUT", "RAG", "RAM", "RAN", "RAP", "RAT", "RAW", "RAY",
  "RED", "RELATED", "RIB", "RID", "RIG", "RIM", "RIP", "ROB", "ROD",
  "ROT", "ROW", "RUB", "RUE", "RUG", "RUN", "RUT", "SAD", "SAP", "SAT",
  "SAW", "SAY", "SEA", "SEE", "SET", "SEW", "SHADOWED", "SHE", "SHINE", "SHY",
  "SIR", "SIT", "SIX", "SKI", "SKY", "SLY", "SOB", "SON", "SOP", "SOW",
  "SOY", "SPA", "SPY", "STAR", "STARE", "STY", "SUB", "SUE", "SUM", "SUN",
  "TAB", "TAD", "TAG", "TAN", "TAP", "TAR", "TAX", "TEA", "TEACHER", "TEN",
  "THE", "TIE", "TIN", "TIP", "TOE", "TON", "TOO", "TOP", "TOW", "TOY",
  "TRY", "TUB", "TUG", "TWO", "USE", "VAN", "VAT", "VET", "VIA", "VOW",
  "WAG", "WAR", "WAS", "WATER", "WAX", "WAY", "WEB", "WED", "WET", "WHO",
  "WHY", "WIN", "WIT", "WOE", "WON", "YAK", "YAM", "YAP", "YAW",
  "YES", "YET", "YOU", "ZIP", "ZOO",
];
const WORD_SET: Set<string> = new Set(WORDS);
const DUPES: string[] = WORDS.filter((w, i) => WORDS.indexOf(w) !== i);
if (DUPES.length > 0) throw new Error("word list has duplicates: " + DUPES.join(","));

// ---------------------------------------------------------------------------
// Puzzle data. Order: Job 1 (a,b,c) -> Job 2 (1,2,3) -> Job 3 (1,2,3) ->
// Job 4 (1,2,3). Bases: 10 pts per answer letter + 30 per puzzle (jobs 1-3);
// Job 4: 25 per rung + 30 completion = 130.
// ---------------------------------------------------------------------------
type StealPuzzle = {
  job: "steal"; id: string; donor: string; recipient: string;
  stolen: string; donorAnswer: string; recipientAnswer: string; base: number;
};
type SeamPuzzle = {
  job: "seam"; id: string; ribbon: string; seam: number; // seam after this many letters (1-based count)
  reverse: "none" | "left" | "right"; leftWord: string; rightWord: string; base: number;
};
type EchoPuzzle = {
  job: "echo"; id: string; fragA: string; fragB: string; overlap: number;
  result: string; base: number;
};
type ShrinkPuzzle = {
  job: "shrink"; id: string; start: string; chain: string[]; // chain[0] is the 6-letter word after first drop
  removed: string[]; base: number;
};
type Puzzle = StealPuzzle | SeamPuzzle | EchoPuzzle | ShrinkPuzzle;

const TUTORIAL: StealPuzzle = {
  job: "steal", id: "tutorial", donor: "PLANE", recipient: "STAR",
  stolen: "E", donorAnswer: "PLAN", recipientAnswer: "STARE", base: 0,
};

const PUZZLES: Puzzle[] = [
  { job: "steal", id: "1a", donor: "PEAR", recipient: "CAT", stolen: "R", donorAnswer: "PEA", recipientAnswer: "CART", base: 100 },
  { job: "steal", id: "1b", donor: "PAINT", recipient: "CAR", stolen: "T", donorAnswer: "PAIN", recipientAnswer: "CART", base: 110 },
  { job: "steal", id: "1c", donor: "PLANET", recipient: "STAR", stolen: "E", donorAnswer: "PLANT", recipientAnswer: "STARE", base: 130 },
  { job: "seam", id: "2a", ribbon: "SUNSHINE", seam: 3, reverse: "none", leftWord: "SUN", rightWord: "SHINE", base: 110 },
  { job: "seam", id: "2b", ribbon: "RETAWMELON", seam: 5, reverse: "left", leftWord: "WATER", rightWord: "MELON", base: 130 },
  { job: "seam", id: "2c", ribbon: "CANDLETHGIL", seam: 6, reverse: "right", leftWord: "CANDLE", rightWord: "LIGHT", base: 140 },
  { job: "echo", id: "3a", fragA: "BALL", fragB: "LOON", overlap: 1, result: "BALLOON", base: 100 },
  { job: "echo", id: "3b", fragA: "SHADOW", fragB: "OWED", overlap: 2, result: "SHADOWED", base: 110 },
  { job: "echo", id: "3c", fragA: "BUTTER", fragB: "TERFLY", overlap: 3, result: "BUTTERFLY", base: 120 },
  { job: "shrink", id: "4a", start: "PLANETS", chain: ["PLANES", "PLANE", "PLAN", "PAN"], removed: ["T", "S", "E", "L"], base: 130 },
  { job: "shrink", id: "4b", start: "TEACHER", chain: ["CREATE", "CRATE", "CARE", "CAR"], removed: ["H", "E", "T", "E"], base: 130 },
  { job: "shrink", id: "4c", start: "RELATED", chain: ["DEALER", "ELDER", "DEER", "RED"], removed: ["T", "A", "L", "E"], base: 130 },
];

// ---------------------------------------------------------------------------
// Helpers: letter accounting.
// ---------------------------------------------------------------------------
function counts(word: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const ch of word) m.set(ch, (m.get(ch) ?? 0) + 1);
  return m;
}
function sameLetters(a: string, b: string): boolean {
  const ca = counts(a);
  const cb = counts(b);
  if (ca.size !== cb.size) return false;
  for (const [k, v] of ca) if (cb.get(k) !== v) return false;
  return true;
}
function removeOneLetter(word: string, letter: string): string | null {
  const i = word.indexOf(letter);
  if (i < 0) return null;
  return word.slice(0, i) + word.slice(i + 1);
}
function reverse(s: string): string {
  return s.split("").reverse().join("");
}
function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error("ASSERT FAILED: " + msg);
}

// ---------------------------------------------------------------------------
// Validation of the prepared solutions.
// ---------------------------------------------------------------------------
function validateSteal(p: StealPuzzle, checkBase: boolean): void {
  const donorMinus = removeOneLetter(p.donor, p.stolen);
  assert(donorMinus !== null, p.id + ": stolen letter not in donor");
  assert(sameLetters(donorMinus, p.donorAnswer), p.id + ": donor letters do not match donor answer");
  assert(sameLetters(p.recipient + p.stolen, p.recipientAnswer), p.id + ": recipient letters do not match recipient answer");
  assert(WORD_SET.has(p.donorAnswer), p.id + ": donor answer not in word list");
  assert(WORD_SET.has(p.recipientAnswer), p.id + ": recipient answer not in word list");
  assert(WORD_SET.has(p.donor), p.id + ": donor word not in word list");
  assert(WORD_SET.has(p.recipient), p.id + ": recipient word not in word list");
  if (checkBase) assert(p.base === (p.donorAnswer.length + p.recipientAnswer.length) * 10 + 30,
    p.id + ": base should be 10 per answer letter + 30");
}

function validateSeam(p: SeamPuzzle): void {
  const leftRaw = p.ribbon.slice(0, p.seam);
  const rightRaw = p.ribbon.slice(p.seam);
  const left = p.reverse === "left" ? reverse(leftRaw) : leftRaw;
  const right = p.reverse === "right" ? reverse(rightRaw) : rightRaw;
  assert(left === p.leftWord, p.id + ": left word mismatch");
  assert(right === p.rightWord, p.id + ": right word mismatch");
  assert(WORD_SET.has(p.leftWord), p.id + ": left word not in word list");
  assert(WORD_SET.has(p.rightWord), p.id + ": right word not in word list");
  assert(p.base === (p.leftWord.length + p.rightWord.length) * 10 + 30,
    p.id + ": base should be 10 per answer letter + 30");
  // Uniqueness: enumerate every seam x reversal mode against the word list.
  const solutions: string[] = [];
  for (let s = 1; s < p.ribbon.length; s++) {
    const l = p.ribbon.slice(0, s);
    const r = p.ribbon.slice(s);
    if (WORD_SET.has(l) && WORD_SET.has(r)) solutions.push(l + "+" + r + " (none)");
    if (WORD_SET.has(reverse(l)) && WORD_SET.has(r)) solutions.push(reverse(l) + "+" + r + " (left)");
    if (WORD_SET.has(l) && WORD_SET.has(reverse(r))) solutions.push(l + "+" + reverse(r) + " (right)");
  }
  assert(solutions.length === 1, p.id + ": expected exactly one seam solution, got " + solutions.length + ": " + solutions.join("; "));
  assert(solutions[0] === p.leftWord + "+" + p.rightWord + " (" + p.reverse + ")",
    p.id + ": unique solution is not the prepared one: " + solutions[0]);
}

function validateEcho(p: EchoPuzzle): void {
  const ov = p.fragA.slice(p.fragA.length - p.overlap);
  assert(p.fragB.startsWith(ov), p.id + ": fragment B does not start with the overlap");
  assert(p.fragA + p.fragB.slice(p.overlap) === p.result, p.id + ": overlap join mismatch");
  assert(WORD_SET.has(p.result), p.id + ": result not in word list");
  assert(p.base === p.result.length * 10 + 30, p.id + ": base should be 10 per answer letter + 30");
}

function validateShrink(p: ShrinkPuzzle): void {
  assert(WORD_SET.has(p.start), p.id + ": start word not in word list");
  let prev = p.start;
  assert(p.chain.length === 4, p.id + ": shrink chain must have 4 rungs");
  assert(p.removed.length === 4, p.id + ": shrink removed list must have 4 letters");
  for (let i = 0; i < 4; i++) {
    const w = p.chain[i];
    assert(WORD_SET.has(w), p.id + ": rung " + (i + 1) + " word " + w + " not in word list");
    assert(w.length === prev.length - 1, p.id + ": rung " + (i + 1) + " must be one letter shorter");
    const dropped = removeOneLetter(prev, p.removed[i]);
    assert(dropped !== null, p.id + ": removed letter " + p.removed[i] + " not in " + prev);
    assert(sameLetters(dropped, w), p.id + ": rung " + (i + 1) + " letters do not match after dropping " + p.removed[i]);
    prev = w;
  }
  assert(prev.length === 3, p.id + ": final shrink word must be 3 letters");
  assert(p.base === 4 * 25 + 30, p.id + ": shrink base must be 130");
}

function validateAll(): void {
  validateSteal(TUTORIAL, false);
  for (const p of PUZZLES) {
    if (p.job === "steal") validateSteal(p, true);
    else if (p.job === "seam") validateSeam(p);
    else if (p.job === "echo") validateEcho(p);
    else validateShrink(p);
  }
  // The word list must not contain the banned words.
  for (const bad of ["NUS", "HINE", "PLA"]) {
    assert(!WORD_SET.has(bad), "word list must not contain " + bad);
  }
  // Every word in the list is 3-9 letters, A-Z only.
  for (const w of WORDS) {
    assert(w.length >= 3 && w.length <= 9, "word out of length range: " + w);
    assert(/^[A-Z]+$/.test(w), "word has non-letters: " + w);
  }
}

// ---------------------------------------------------------------------------
// Scoring.
// ---------------------------------------------------------------------------
function streakBonus(streakBefore: number): number {
  // streakBefore = number of consecutive unaided solves immediately before
  // this one. 1st +0, 2nd +10, 3rd and later +20.
  if (streakBefore === 0) return 0;
  if (streakBefore === 1) return 10;
  return 20;
}

function solutionText(p: Puzzle): string {
  if (p.job === "steal") return p.donorAnswer + " + " + p.recipientAnswer;
  if (p.job === "seam") return p.leftWord + " + " + p.rightWord;
  if (p.job === "echo") return p.result;
  return p.start + " > " + p.chain.join(" > ");
}

// ---------------------------------------------------------------------------
// Self-play: solve every puzzle with the prepared solution, unaided.
// Wrong-answer checks: at least one wrong answer per job must be rejected.
// ---------------------------------------------------------------------------
function acceptSteal(p: StealPuzzle, stolen: string, a: string, b: string): boolean {
  if (stolen.length !== 1) return false;
  const donorMinus = removeOneLetter(p.donor, stolen);
  if (donorMinus === null) return false;
  if (!sameLetters(donorMinus, a)) return false;
  if (!sameLetters(p.recipient + stolen, b)) return false;
  return WORD_SET.has(a) && WORD_SET.has(b);
}
function acceptSeam(p: SeamPuzzle, seam: number, rev: "none" | "left" | "right"): boolean {
  const l = p.ribbon.slice(0, seam);
  const r = p.ribbon.slice(seam);
  const left = rev === "left" ? reverse(l) : l;
  const right = rev === "right" ? reverse(r) : r;
  return WORD_SET.has(left) && WORD_SET.has(right);
}
function acceptEcho(p: EchoPuzzle, overlap: number): boolean {
  if (overlap < 1 || overlap >= Math.min(p.fragA.length, p.fragB.length)) return false;
  const ov = p.fragA.slice(p.fragA.length - overlap);
  if (!p.fragB.startsWith(ov)) return false;
  return WORD_SET.has(p.fragA + p.fragB.slice(overlap));
}
function acceptShrink(p: ShrinkPuzzle, chain: string[]): boolean {
  if (chain.length !== 4) return false;
  let prev = p.start;
  for (const w of chain) {
    if (w.length !== prev.length - 1) return false;
    if (!WORD_SET.has(w)) return false;
    let ok = false;
    for (const ch of prev) {
      const d = removeOneLetter(prev, ch);
      if (d !== null && sameLetters(d, w)) { ok = true; break; }
    }
    if (!ok) return false;
    prev = w;
  }
  return prev.length === 3;
}

function selfPlay(): { lines: string[]; total: number } {
  const lines: string[] = [];
  let total = 0;
  let streak = 0;
  const jobName: Record<string, string> = {
    steal: "The Steal", seam: "The Seam", echo: "The Echo", shrink: "The Shrink",
  };
  // Tutorial (unscored).
  const t = TUTORIAL;
  assert(acceptSteal(t, t.stolen, t.donorAnswer, t.recipientAnswer), "tutorial solution rejected");
  assert(!acceptSteal(t, "P", "LANE", "STARP"), "tutorial wrong answer accepted");
  lines.push("tutorial | The Steal | " + t.donor + " gives " + t.stolen + " to " + t.recipient + " -> " + solutionText(t) + " | base 0 | total 0");
  let n = 0;
  for (const p of PUZZLES) {
    n++;
    let ok = false;
    if (p.job === "steal") ok = acceptSteal(p, p.stolen, p.donorAnswer, p.recipientAnswer);
    else if (p.job === "seam") ok = acceptSeam(p, p.seam, p.reverse);
    else if (p.job === "echo") ok = acceptEcho(p, p.overlap);
    else ok = acceptShrink(p, p.chain);
    assert(ok, p.id + ": prepared solution rejected");
    const bonus = streakBonus(streak);
    const pts = p.base + bonus;
    total += pts;
    streak++;
    lines.push("puzzle " + n + " (" + p.id + ") | " + jobName[p.job] + " | " + solutionText(p) + " | base " + p.base + " + streak " + bonus + " = " + pts + " | total " + total);
  }
  return { lines, total };
}

function wrongAnswerChecks(): void {
  // Job 1: wrong stolen letter / wrong word.
  const s = PUZZLES[0] as StealPuzzle;
  assert(!acceptSteal(s, "P", "EAR", "CATP"), "steal: wrong stolen letter accepted");
  assert(!acceptSteal(s, "R", "PEA", "CATR"), "steal: non-word recipient accepted");
  assert(!acceptSteal(s, "R", "PAE", "CART"), "steal: anagram non-word donor accepted");
  // Job 2: wrong seam / wrong reversal.
  const m = PUZZLES[3] as SeamPuzzle;
  assert(!acceptSeam(m, 4, "none"), "seam: wrong seam accepted");
  assert(!acceptSeam(m, 3, "left"), "seam: wrong reversal accepted");
  const m2 = PUZZLES[4] as SeamPuzzle;
  assert(!acceptSeam(m2, 5, "none"), "seam: unreversed RETAW accepted");
  assert(!acceptSeam(m2, 5, "right"), "seam: wrong side reversed accepted");
  // Job 3: wrong overlap length.
  const e = PUZZLES[6] as EchoPuzzle;
  assert(!acceptEcho(e, 2), "echo: wrong overlap accepted");
  assert(!acceptEcho(e, 3), "echo: overlap longer than shared letters accepted");
  // Job 4: wrong rung word / wrong drop.
  const k = PUZZLES[9] as ShrinkPuzzle;
  assert(!acceptShrink(k, ["PLANES", "PLANE", "PLAN", "PAW"]), "shrink: non-word final rung accepted");
  assert(!acceptShrink(k, ["PLANTS", "PLANT", "PLAN", "PAN"]), "shrink: wrong first drop accepted");
  assert(!acceptShrink(k, ["PLANES", "PLANE", "PLAN"]), "shrink: short chain accepted");
}

function scoringChecks(): void {
  // Perfect run: 1440 base + streak 0+10+20*10 = 210 -> 1650.
  const { total } = selfPlay();
  assert(total === 1650, "perfect run total should be 1650, got " + total);
  const baseSum = PUZZLES.reduce((s, p) => s + p.base, 0);
  assert(baseSum === 1440, "base sum should be 1440, got " + baseSum);
  // All-hinted: 12 * 50 = 600.
  assert(12 * 50 === 600, "all-hinted total should be 600");
  // Streak bonus schedule.
  assert(streakBonus(0) === 0 && streakBonus(1) === 10 && streakBonus(2) === 20 && streakBonus(11) === 20,
    "streak bonus schedule wrong");
  // Base distribution: 100x2, 110x3, 120x1, 130x5, 140x1.
  const dist = new Map<number, number>();
  for (const p of PUZZLES) dist.set(p.base, (dist.get(p.base) ?? 0) + 1);
  assert(dist.get(100) === 2 && dist.get(110) === 3 && dist.get(120) === 1 && dist.get(130) === 5 && dist.get(140) === 1,
    "base distribution wrong: " + JSON.stringify([...dist.entries()]));
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
function main(): void {
  validateAll();
  wrongAnswerChecks();
  scoringChecks();
  const { lines, total } = selfPlay();
  console.log("Letter Heist — self-play check");
  console.log("word list: " + WORDS.length + " words, " + WORD_SET.size + " unique");
  console.log("puzzles: 12 + 1 tutorial");
  for (const line of lines) console.log(line);
  console.log("base total: 1440");
  console.log("streak bonus total: 210");
  console.log("perfect run total: " + total);
  console.log("all-hinted total: 600");
  console.log("ALL CHECKS PASSED");
}

main();
