// Alley Duel card catalogue: four suits told apart by shape AND colour,
// twelve card faces, and three starter decks built around a suit each.

export const SUITS = {
  tea:     { id: "tea",     name: "Tea Cup",  cn: "茶盏", colour: "#1f8a7a", deep: "#0f5c50", paper: "#e3f2ec", shape: "cup" },
  snack:   { id: "snack",   name: "Snack",    cn: "点心", colour: "#d98a1f", deep: "#9a5b0e", paper: "#fbeed3", shape: "diamond" },
  lantern: { id: "lantern", name: "Lantern",  cn: "灯笼", colour: "#c93b32", deep: "#8c241e", paper: "#fbe4dd", shape: "lantern" },
  abacus:  { id: "abacus",  name: "Abacus",   cn: "算盘", colour: "#6c4fb0", deep: "#46307c", paper: "#eae4f8", shape: "abacus" },
};

// atk = damage to the rival, guard = shield for you, heal, draw, steam,
// weaken = shave points off the rival's telegraphed strike.
export const CARDS = {
  "first-pour":   { suit: "tea",     name: "First Pour",    cn: "头泡茶", cost: 1, atk: 3,  guard: 0, text: "A clean opening sip." },
  "steam-veil":   { suit: "tea",     name: "Steam Veil",    cn: "茶雾",   cost: 1, atk: 0,  guard: 6, text: "Hide behind the steam." },
  "bitter-leaf":  { suit: "tea",     name: "Bitter Leaf",   cn: "苦茶",   cost: 2, atk: 6,  guard: 0, weaken: 3, text: "Strike 6 · rival strike −3." },
  "shared-pot":   { suit: "tea",     name: "Shared Pot",    cn: "同壶",   cost: 2, atk: 0,  guard: 4, heal: 4, text: "Guard 4 · heal 4." },
  "sesame-crisp": { suit: "snack",   name: "Sesame Crisp",  cn: "麻花",   cost: 0, atk: 1,  guard: 0, text: "Free. Crunchy morale." },
  "soup-dumpling":{ suit: "snack",   name: "Soup Dumpling", cn: "小笼包", cost: 1, atk: 2,  guard: 3, text: "Strike 2 · guard 3." },
  "scallion-cake":{ suit: "snack",   name: "Scallion Cake", cn: "葱油饼", cost: 2, atk: 6,  guard: 0, text: "Heavy, golden, final." },
  "sugar-figure": { suit: "snack",   name: "Sugar Figure",  cn: "糖人",   cost: 1, atk: 0,  guard: 0, draw: 2, text: "Draw 2 cards." },
  "red-glow":     { suit: "lantern", name: "Red Glow",      cn: "红光",   cost: 1, atk: 4,  guard: 0, text: "The alley watches." },
  "paper-shade":  { suit: "lantern", name: "Paper Shade",   cn: "纸罩",   cost: 1, atk: 0,  guard: 7, text: "Thin paper, thick nerve." },
  "festival-flare":{ suit: "lantern",name: "Festival Flare",cn: "花灯会", cost: 3, atk: 7, guard: 0, text: "Every lantern at once." },
  "night-market": { suit: "lantern", name: "Night Market",  cn: "夜市",   cost: 2, atk: 3,  guard: 0, draw: 1, steam: 1, text: "Strike 3 · draw 1 · +1 steam." },
  "quick-beads":  { suit: "abacus",  name: "Quick Beads",   cn: "快算",   cost: 1, atk: 2,  guard: 0, steam: 1, text: "Strike 2 · +1 steam." },
  "ledger-wall":  { suit: "abacus",  name: "Ledger Wall",   cn: "账本墙", cost: 2, atk: 0,  guard: 10, text: "Numbers do not blink." },
  "exact-change": { suit: "abacus",  name: "Exact Change",  cn: "找零",   cost: 2, atk: 5,  guard: 4, text: "Strike 5 · guard 4." },
  "settle-up":    { suit: "abacus",  name: "Settle Up",     cn: "结账",   cost: 3, atk: 7,  guard: 0, weaken: 4, text: "Strike 7 · rival strike −4." },
};

export const DECKS = [
  {
    id: "teahouse", name: "Teahouse Regular", cn: "茶馆常客", suit: "tea",
    blurb: "Guard, heal and bitter counters. Outlast Uncle Zhou.",
    cards: ["first-pour","first-pour","first-pour","steam-veil","steam-veil","steam-veil",
      "bitter-leaf","bitter-leaf","shared-pot","shared-pot","soup-dumpling","soup-dumpling",
      "red-glow","red-glow","quick-beads","sugar-figure","paper-shade","sesame-crisp"],
  },
  {
    id: "lantern", name: "Lantern Runner", cn: "提灯人", suit: "lantern",
    blurb: "Big red strikes and festival flares. Win fast or glow out.",
    cards: ["red-glow","red-glow","red-glow","festival-flare","festival-flare","paper-shade",
      "paper-shade","night-market","night-market","scallion-cake","scallion-cake","sesame-crisp",
      "sesame-crisp","first-pour","steam-veil","quick-beads","sugar-figure","soup-dumpling"],
  },
  {
    id: "ledger", name: "Ledger Keeper", cn: "账房先生", suit: "abacus",
    blurb: "Steam tricks and exact change. Every bead accounted for.",
    cards: ["quick-beads","quick-beads","quick-beads","ledger-wall","ledger-wall","exact-change",
      "exact-change","settle-up","settle-up","soup-dumpling","soup-dumpling","sugar-figure",
      "sugar-figure","steam-veil","first-pour","red-glow","sesame-crisp","paper-shade"],
  },
];

let uid = 0;
export function makeCard(id) { return { uid: ++uid, id, ...CARDS[id] }; }
export function buildDeck(deckId, shuffle) {
  const deck = DECKS.find((d) => d.id === deckId) ?? DECKS[0];
  return shuffle(deck.cards.map(makeCard));
}
