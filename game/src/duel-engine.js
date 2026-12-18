// Duel engine: pure turn logic for Alley Duel. No DOM in here — the table
// renderer reads this state, and the rival's next move is always telegraphed
// one turn ahead so every hand is a readable, counterable decision.

import { buildDeck, makeCard } from "./cards.js";

export const MAX_HP = 30;
export const STEAM_PER_TURN = 3;
export const HAND_SIZE = 5;

// The rival cycles a readable pattern, shuffled a little each duel:
// strike, guard-and-charge, brew (heal), then a heavy strike if charged.
const INTENT_KINDS = {
  strike: { icon: "sword", label: "Strike" },
  charge: { icon: "shield", label: "Guard & Charge" },
  brew:   { icon: "cup", label: "Brew" },
  heavy:  { icon: "flame", label: "Heavy Strike" },
};
export { INTENT_KINDS };

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Duel {
  constructor(deckId = "teahouse", seed = (Math.random() * 1e9) | 0) {
    this.rand = mulberry(seed);
    this.shuffle = (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = (this.rand() * (i + 1)) | 0;
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
    this.deckId = deckId;
    this.deck = buildDeck(deckId, this.shuffle);
    this.discardPile = [];
    this.hand = [];
    this.rivalHandCount = 5;
    this.player = { hp: MAX_HP, shield: 0 };
    this.rival = { hp: MAX_HP, shield: 0, charge: 0 };
    this.steam = STEAM_PER_TURN;
    this.turn = 1;
    this.chainSuit = null;   // suit of the last card played this turn
    this.chain = 0;          // same-suit cards in a row this turn
    this.bestChain = 0;
    this.played = [];        // cards played this turn, for the table lane
    this.log = "Uncle Zhou pours. Your move — read his intent, then play.";
    this.stats = { dealt: 0, taken: 0, cards: 0, discards: 0, healed: 0 };
    this.over = null;        // "win" | "loss"
    this.intent = this.rollIntent(true);
    this.drawCards(HAND_SIZE);
  }

  rollIntent(first = false) {
    const turn = this.turn;
    if (this.rival.charge > 0 && turn > 1) {
      return { kind: "heavy", amount: 9 + this.rival.charge + ((turn / 3) | 0) };
    }
    const cycle = ["strike", "charge", "strike", "brew", "strike", "charge"];
    let kind = first ? "strike" : cycle[(turn - 1) % cycle.length];
    if (kind === "brew" && this.rival.hp > MAX_HP - 5) kind = "strike";
    if (kind === "strike") return { kind, amount: 7 + ((turn / 2) | 0) + ((this.rand() * 3) | 0) };
    if (kind === "charge") return { kind, amount: 8 };
    return { kind: "brew", amount: 8 };
  }

  drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (!this.deck.length) {
        if (!this.discardPile.length) return;
        this.deck = this.shuffle(this.discardPile.splice(0));
        this.log = "The discard pile is shuffled back into the deck.";
      }
      this.hand.push(this.deck.pop());
    }
  }

  // Combo preview: chaining the same suit adds +2 per link to strike/guard.
  comboBonus(card) {
    return this.chainSuit === card.suit && this.chain > 0 ? this.chain * 2 : 0;
  }
  canPlay(card) { return !this.over && card.cost <= this.steam; }

  playCard(uid) {
    const i = this.hand.findIndex((c) => c.uid === uid);
    if (i < 0) return null;
    const card = this.hand[i];
    if (!this.canPlay(card)) return null;
    this.hand.splice(i, 1);
    this.steam -= card.cost;
    const bonus = this.comboBonus(card);
    if (this.chainSuit === card.suit) this.chain += 1;
    else { this.chainSuit = card.suit; this.chain = 1; }
    this.bestChain = Math.max(this.bestChain, this.chain);
    this.stats.cards += 1;

    const events = [];
    const atk = card.atk ? card.atk + bonus : 0;
    const guard = card.guard ? card.guard + bonus : 0;
    if (atk) {
      const through = Math.max(0, atk - this.rival.shield);
      this.rival.shield = Math.max(0, this.rival.shield - atk);
      this.rival.hp -= through;
      this.stats.dealt += through;
      events.push({ type: "hit-rival", amount: atk, through });
    }
    if (guard) { this.player.shield += guard; events.push({ type: "guard", amount: guard }); }
    if (card.heal) {
      const healed = Math.min(MAX_HP - this.player.hp, card.heal);
      this.player.hp += healed; this.stats.healed += healed;
      events.push({ type: "heal", amount: healed });
    }
    if (card.steam) { this.steam += card.steam; events.push({ type: "steam", amount: card.steam }); }
    if (card.weaken && (this.intent.kind === "strike" || this.intent.kind === "heavy")) {
      this.intent.amount = Math.max(0, this.intent.amount - card.weaken);
      events.push({ type: "weaken", amount: card.weaken });
    }
    if (card.draw) { this.drawCards(card.draw); events.push({ type: "draw", amount: card.draw }); }

    this.played.push(card);
    this.discardPile.push(card);
    this.log = bonus
      ? `连击 ×${this.chain}! ${card.name} lands with +${bonus} combo.`
      : `${card.name} ${card.cn} — ${card.text}`;
    if (this.rival.hp <= 0) { this.rival.hp = 0; this.over = "win"; }
    return { card, bonus, events };
  }

  // Discard a card for +1 steam: the pressure valve when the hand is wrong.
  discardForSteam(uid) {
    const i = this.hand.findIndex((c) => c.uid === uid);
    if (i < 0 || this.over) return null;
    const [card] = this.hand.splice(i, 1);
    this.discardPile.push(card);
    this.steam += 1;
    this.stats.discards += 1;
    this.log = `${card.name} traded for +1 steam.`;
    return card;
  }

  endTurn() {
    if (this.over) return null;
    const intent = this.intent;
    const events = [];
    if (intent.kind === "strike" || intent.kind === "heavy") {
      const through = Math.max(0, intent.amount - this.player.shield);
      this.player.shield = Math.max(0, this.player.shield - intent.amount);
      this.player.hp -= through;
      this.stats.taken += through;
      events.push({ type: "hit-player", amount: intent.amount, through });
      this.log = intent.kind === "heavy"
        ? `Uncle Zhou's charged strike lands for ${intent.amount}!`
        : `Uncle Zhou strikes for ${intent.amount}.`;
      this.rival.charge = 0;
    } else if (intent.kind === "charge") {
      this.rival.shield += intent.amount;
      this.rival.charge = 5;
      events.push({ type: "rival-guard", amount: intent.amount });
      this.log = "Uncle Zhou guards and charges — a heavy strike is coming.";
    } else {
      const healed = Math.min(MAX_HP - this.rival.hp, intent.amount);
      this.rival.hp += healed;
      events.push({ type: "rival-heal", amount: healed });
      this.log = `Uncle Zhou brews and recovers ${healed}.`;
    }
    this.rivalHandCount = 4 + ((this.rand() * 3) | 0);
    if (this.player.hp <= 0) { this.player.hp = 0; this.over = "loss"; return { intent, events }; }

    this.turn += 1;
    this.steam = STEAM_PER_TURN;
    this.chainSuit = null;
    this.chain = 0;
    this.played = [];
    this.player.shield = Math.floor(this.player.shield / 2); // guard fades
    this.drawCards(Math.min(2, Math.max(0, 7 - this.hand.length))); // draw 2; unplayed cards stay
    this.intent = this.rollIntent();
    return { intent, events };
  }

  // Staged mid-duel state for the cover screenshot: a real position the
  // engine could reach — combo live, intent telegraphed, both hands visible.
  static stagedCover() {
    const d = new Duel("teahouse", 20261218);
    d.turn = 4;
    d.player = { hp: 24, shield: 6 };
    d.rival = { hp: 21, shield: 4, charge: 0 };
    d.steam = 2;
    d.intent = { kind: "strike", amount: 9 };
    d.hand = ["bitter-leaf", "steam-veil", "red-glow", "soup-dumpling", "quick-beads"].map(makeCard);
    d.played = [makeCard("first-pour"), makeCard("shared-pot")];
    d.chainSuit = "tea"; d.chain = 2; d.bestChain = 2;
    d.rivalHandCount = 5;
    d.discardPile = ["sesame-crisp", "red-glow", "steam-veil"].map(makeCard);
    d.deck = d.deck.slice(0, 10);
    d.stats = { dealt: 13, taken: 9, cards: 7, discards: 1, healed: 4 };
    d.log = "连击 ×2! Play another 茶盏 Tea card for +4 — or guard against his Strike 9.";
    return d;
  }
}
