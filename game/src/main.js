// Alley Duel entry point: title screen with deck choice, the duel table,
// win / loss screens with match stats, keyboard + mouse play, and staged
// ?shot= scenes so screenshots are real renders of the game's own code.

import { CARDS, DECKS, SUITS, makeCard } from "./cards.js";
import { Duel } from "./duel-engine.js";
import { renderTable, cardFace } from "./table-render.js";
import { portrait, suitIcon } from "./card-art.js";
import { burst, floatNumber, isMuted, setMuted, sfx, shake } from "./effects-and-sound.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const ui = { screen: "title", deckId: "teahouse", selectedUid: null, duel: null, busy: false };

function titleScreen() {
  ui.screen = "title";
  app.innerHTML = `
  <section class="title-screen">
    <div class="lanterns" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <p class="kicker">SHANGHAI · 弄堂茶馆 · A TEAHOUSE CARD DUEL</p>
    <h1>弄堂牌王<span>ALLEY DUEL</span></h1>
    <p class="tagline">Uncle Zhou has held the corner table for thirty years.
      Read his next move, chain your suits, and empty his teapot — <b>30 ♥</b> — before he empties yours.</p>
    <div class="how-row">
      <span>👁 <b>Read intent</b> — his next strike is always shown</span>
      <span>🔗 <b>连击 combo</b> — same suit in a row, +2 per link</span>
      <span>♨ <b>Steam</b> — 3 a turn, discard a card for +1</span>
    </div>
    <h2 class="pick-title">Pick your deck · 选一副牌</h2>
    <div class="deck-row">
      ${DECKS.map((deck) => `
        <button type="button" class="deck-choice ${ui.deckId === deck.id ? "chosen" : ""}" data-deck="${deck.id}"
          style="--suit:${SUITS[deck.suit].colour};--deep:${SUITS[deck.suit].deep};--paper:${SUITS[deck.suit].paper}">
          <span class="deck-suit">${suitIcon(deck.suit, 54)}</span>
          <span class="deck-name">${deck.name}</span>
          <span class="deck-cn">${deck.cn} · ${SUITS[deck.suit].cn} ${SUITS[deck.suit].name} suit</span>
          <span class="deck-blurb">${deck.blurb}</span>
          <span class="deck-count">18 cards</span>
        </button>`).join("")}
    </div>
    <div class="suit-legend">
      ${Object.values(SUITS).map((s) => `<span style="--suit:${s.colour}">${suitIcon(s.id, 30)} ${s.cn} ${s.name}</span>`).join("")}
    </div>
    <button type="button" class="big-start" id="start-duel">Sit Down &amp; Duel · 开局</button>
    <p class="controls-line">Mouse or keys <b>1–5</b> play a card · <b>D</b> discard for steam · <b>Space</b> end turn · <b>M</b> mute</p>
  </section>`;
  app.querySelectorAll("[data-deck]").forEach((el) =>
    el.addEventListener("click", () => { ui.deckId = el.dataset.deck; sfx.discard(); titleScreen(); }));
  document.getElementById("start-duel").addEventListener("click", () => startDuel(ui.deckId));
  window.__shotReady = true;
}

function startDuel(deckId, staged = null) {
  ui.screen = "duel";
  ui.deckId = deckId;
  ui.duel = staged ?? new Duel(deckId);
  ui.selectedUid = ui.duel.hand[0]?.uid ?? null;
  drawTable(true);
}

function drawTable(dealt = false) {
  app.innerHTML = `
    <header class="top-bar">
      <span class="brand">弄堂牌王 · ALLEY DUEL</span>
      <span class="top-actions">
        <button type="button" id="mute-btn" aria-label="Toggle sound">${isMuted() ? "🔇" : "♪"}</button>
        <button type="button" id="quit-btn">Decks 换牌</button>
      </span>
    </header>
    ${renderTable(ui.duel, ui)}`;
  if (dealt) app.querySelectorAll(".hand .card").forEach((el, i) => {
    el.classList.add("deal-in");
    el.style.animationDelay = `${i * 0.09}s`;
  });
  app.querySelectorAll(".hand .card").forEach((el) => {
    el.addEventListener("click", () => playFromHand(Number(el.dataset.uid)));
    el.addEventListener("contextmenu", (e) => { e.preventDefault(); discardFromHand(Number(el.dataset.uid)); });
  });
  document.getElementById("end-turn").addEventListener("click", endTurn);
  document.getElementById("mute-btn").addEventListener("click", () => { setMuted(!isMuted()); drawTable(); });
  document.getElementById("quit-btn").addEventListener("click", titleScreen);
  window.__shotReady = true;
}

function playFromHand(uid) {
  if (ui.busy || ui.screen !== "duel") return;
  const duel = ui.duel;
  const card = duel.hand.find((c) => c.uid === uid);
  if (!card) return;
  if (!duel.canPlay(card)) { sfx.denied(); shake(app.querySelector(`[data-uid="${uid}"]`)); return; }
  const result = duel.playCard(uid);
  if (!result) return;
  if (result.bonus) sfx.combo(duel.chain); else sfx.play();
  ui.selectedUid = duel.hand[0]?.uid ?? null;
  drawTable();
  const rival = document.getElementById("rival-panel");
  const player = document.getElementById("player-panel");
  for (const ev of result.events) {
    if (ev.type === "hit-rival") { sfx.hit(); shake(rival); floatNumber(rival, `-${ev.through}`, "dmg"); burst(rival, ["#c93b32", "#f2b04a", "#f6ecd7"]); }
    if (ev.type === "guard") { sfx.guard(); floatNumber(player, `🛡 +${ev.amount}`, "grd"); }
    if (ev.type === "heal") { sfx.heal(); floatNumber(player, `♥ +${ev.amount}`, "heal"); }
    if (ev.type === "weaken") floatNumber(rival, `strike -${ev.amount}`, "weaken");
    if (ev.type === "steam") floatNumber(player, `♨ +${ev.amount}`, "steam");
  }
  if (duel.over) setTimeout(() => endScreen(duel.over), 900);
}

function discardFromHand(uid) {
  if (ui.busy || ui.screen !== "duel") return;
  if (ui.duel.discardForSteam(uid)) {
    sfx.discard();
    ui.selectedUid = ui.duel.hand[0]?.uid ?? null;
    drawTable();
    floatNumber(document.getElementById("player-panel"), "♨ +1", "steam");
  }
}

function endTurn() {
  if (ui.busy || ui.screen !== "duel" || ui.duel.over) return;
  ui.busy = true;
  const duel = ui.duel;
  const result = duel.endTurn();
  drawTable();
  const player = document.getElementById("player-panel");
  const rival = document.getElementById("rival-panel");
  for (const ev of result?.events ?? []) {
    if (ev.type === "hit-player") { sfx.hit(); shake(player); floatNumber(player, `-${ev.through}`, "dmg"); burst(player, ["#c93b32", "#e8dcc4"]); }
    if (ev.type === "rival-guard") { sfx.guard(); floatNumber(rival, `🛡 +${ev.amount}`, "grd"); }
    if (ev.type === "rival-heal") { sfx.heal(); floatNumber(rival, `♥ +${ev.amount}`, "heal"); }
  }
  ui.selectedUid = duel.hand[0]?.uid ?? null;
  setTimeout(() => {
    ui.busy = false;
    if (duel.over) endScreen(duel.over);
    else drawTable(true);
  }, 650);
}

function endScreen(outcome) {
  ui.screen = outcome;
  const duel = ui.duel;
  const win = outcome === "win";
  if (win) sfx.win(); else sfx.loss();
  const deck = DECKS.find((d) => d.id === ui.deckId);
  app.innerHTML = `
  <section class="end-screen ${win ? "win" : "loss"}">
    <div class="lanterns" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="end-portraits">${portrait("player", 96)}<span class="vs">${win ? "胜" : "负"}</span>${portrait("rival", 96)}</div>
    <h1>${win ? "牌王是你！" : "茶凉了…"}</h1>
    <p class="end-sub">${win
      ? "YOU WIN · Uncle Zhou slides the corner-table teapot across. The alley has a new Alley King."
      : "YOU LOSE · Uncle Zhou refills your cup, kindly. “Again tomorrow, Ah Zhen.”"}</p>
    <div class="score-line">${win ? "🏆" : "🍵"} Final life — you <b>${duel.player.hp} ♥</b> · Uncle Zhou <b>${duel.rival.hp} ♥</b> · ${deck.name} deck</div>
    <div class="stats-grid">
      <span><b>${duel.turn}</b><i>turns 回合</i></span>
      <span><b>${duel.stats.dealt}</b><i>damage dealt 伤害</i></span>
      <span><b>${duel.stats.taken}</b><i>damage taken 受伤</i></span>
      <span><b>×${Math.max(1, duel.bestChain)}</b><i>best 连击 combo</i></span>
      <span><b>${duel.stats.cards}</b><i>cards played 出牌</i></span>
      <span><b>${duel.stats.discards}</b><i>discards for steam 弃牌</i></span>
    </div>
    <div class="end-actions">
      <button type="button" class="big-start" id="rematch">Rematch · 再来一局</button>
      <button type="button" class="ghost-btn" id="change-deck">Change Deck 换牌组</button>
    </div>
    <p class="controls-line">Press <b>R</b> for a rematch</p>
  </section>`;
  document.getElementById("rematch").addEventListener("click", () => startDuel(ui.deckId));
  document.getElementById("change-deck").addEventListener("click", titleScreen);
  if (win) burst(app.querySelector(".end-portraits"), ["#c93b32", "#f2b04a", "#1f8a7a", "#f6ecd7"], 42);
  window.__shotReady = true;
}

document.addEventListener("keydown", (e) => {
  if (ui.screen === "title" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); startDuel(ui.deckId); return; }
  if ((ui.screen === "win" || ui.screen === "loss") && (e.key === "r" || e.key === "R")) { startDuel(ui.deckId); return; }
  if (ui.screen !== "duel") return;
  const duel = ui.duel;
  if (e.key >= "1" && e.key <= "9") {
    const card = duel.hand[Number(e.key) - 1];
    if (card) playFromHand(card.uid);
  } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); endTurn(); }
  else if (e.key === "d" || e.key === "D") { if (ui.selectedUid) discardFromHand(ui.selectedUid); }
  else if (e.key === "m" || e.key === "M") { setMuted(!isMuted()); drawTable(); }
  else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const i = duel.hand.findIndex((c) => c.uid === ui.selectedUid);
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + duel.hand.length) % duel.hand.length;
    ui.selectedUid = duel.hand[next]?.uid ?? null;
    drawTable();
  }
});

// Staged scenes for screenshots — real renders of the same screens.
if (shot === "cover") startDuel("teahouse", Duel.stagedCover());
else if (shot === "title") titleScreen();
else if (shot === "win" || shot === "loss") {
  const duel = Duel.stagedCover();
  duel.turn = 9;
  duel.stats = { dealt: 34, taken: 18, cards: 21, discards: 3, healed: 8 };
  duel.bestChain = 3;
  if (shot === "win") { duel.player.hp = 14; duel.rival.hp = 0; duel.over = "win"; }
  else { duel.player.hp = 0; duel.rival.hp = 11; duel.over = "loss"; duel.stats.dealt = 19; duel.stats.taken = 30; }
  ui.duel = duel; ui.deckId = "teahouse";
  endScreen(shot);
} else titleScreen();

// Keep the catalogue referenced for the dossier outline.
void CARDS; void cardFace; void makeCard;
