// Table renderer: draws the whole duel from engine state — rival hand
// face-down at the top, telegraphed intent, the played-card lane, combo
// meter, and the player's fanned hand with readable cost / strike / guard.

import { SUITS } from "./cards.js";
import { INTENT_KINDS, MAX_HP } from "./duel-engine.js";
import { cardBack, intentIcon, portrait, suitIcon } from "./card-art.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function hpBar(hp, shield, who) {
  const pct = Math.max(0, (hp / MAX_HP) * 100);
  return `<div class="hp-row">
    <span class="hp-heart" aria-hidden="true">♥</span>
    <div class="hp-track"><div class="hp-fill ${who}" style="width:${pct}%"></div></div>
    <span class="hp-num">${hp}<small>/${MAX_HP}</small></span>
    ${shield > 0 ? `<span class="shield-chip" title="Shield absorbs damage first">🛡 ${shield}</span>` : ""}
  </div>`;
}

export function intentBubble(duel) {
  const intent = duel.intent;
  const meta = INTENT_KINDS[intent.kind];
  const detail = {
    strike: `hits you for <b>${intent.amount}</b>`,
    heavy: `charged hit for <b>${intent.amount}</b>!`,
    charge: `gains <b>${intent.amount} shield</b>, then charges`,
    brew: `heals <b>${intent.amount}</b>`,
  }[intent.kind];
  return `<div class="intent intent-${intent.kind}" role="status" aria-label="Rival intent: ${meta.label} ${intent.amount}">
    <span class="intent-label">NEXT · 下一招</span>
    <span class="intent-main">${intentIcon(meta.icon, 40)} ${meta.label} <b class="intent-amount">${intent.amount}</b></span>
    <span class="intent-detail">${detail} — guard, weaken, or race him</span>
  </div>`;
}

export function cardFace(card, duel, { selected = false, index = 0, small = false } = {}) {
  const suit = SUITS[card.suit];
  const bonus = duel ? duel.comboBonus(card) : 0;
  const affordable = !duel || duel.canPlay(card);
  const stats = [
    card.atk ? `<span class="stat atk">⚔ ${card.atk}${bonus ? `<em>+${bonus}</em>` : ""}</span>` : "",
    card.guard ? `<span class="stat grd">🛡 ${card.guard}${bonus ? `<em>+${bonus}</em>` : ""}</span>` : "",
    card.heal ? `<span class="stat heal">♥ ${card.heal}</span>` : "",
    card.draw ? `<span class="stat draw">✦ draw ${card.draw}</span>` : "",
    card.steam ? `<span class="stat steam">♨ +${card.steam}</span>` : "",
  ].join("");
  return `<button type="button" class="card ${small ? "card-small" : ""} ${selected ? "selected" : ""} ${affordable ? "" : "unaffordable"} ${bonus ? "combo-ready" : ""}"
      data-uid="${card.uid}" style="--suit:${suit.colour};--deep:${suit.deep};--paper:${suit.paper};--tilt:${(index - 2) * 2.2}deg"
      aria-label="${esc(card.name)}, ${suit.name} suit, cost ${card.cost}. ${esc(card.text)}">
    <span class="card-cost ${affordable ? "" : "cost-short"}">${card.cost}</span>
    <span class="card-suit">${suitIcon(card.suit, small ? 32 : 42)}<i>${suit.cn} ${suit.name}</i></span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-cn">${card.cn}</span>
    <span class="card-stats">${stats}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${bonus ? `<span class="combo-tag">连击 +${bonus}</span>` : ""}
    <span class="card-key">${index + 1}</span>
  </button>`;
}

function rivalHand(count) {
  return `<div class="rival-hand" aria-label="Rival holds ${count} cards">
    ${Array.from({ length: count }, (_, i) =>
      `<span class="back-card" style="--tilt:${(i - (count - 1) / 2) * 5}deg;--lift:${Math.abs(i - (count - 1) / 2) * 4}px">${cardBack()}</span>`).join("")}
  </div>`;
}

function steamPips(steam) {
  return `<span class="steam-pips" aria-label="${steam} steam">
    ${Array.from({ length: Math.max(3, steam) }, (_, i) =>
      `<span class="pip ${i < steam ? "lit" : ""}">♨</span>`).join("")}
    <b>${steam} steam 蒸汽</b></span>`;
}

export function renderTable(duel, ui) {
  const chainSuit = duel.chainSuit ? SUITS[duel.chainSuit] : null;
  return `
  <section class="table" aria-label="Card table">
    <div class="rival-row">
      <div class="duelist rival" id="rival-panel">
        ${portrait("rival", 78)}
        <div class="duelist-info">
          <div class="duelist-name">Uncle Zhou <span>周伯 · rival</span></div>
          ${hpBar(duel.rival.hp, duel.rival.shield, "rival")}
        </div>
      </div>
      ${rivalHand(duel.rivalHandCount)}
      ${intentBubble(duel)}
    </div>

    <div class="lane-row">
      <div class="pile" title="Your deck"><span class="pile-card">${cardBack()}</span><b>${duel.deck.length}</b><i>deck 牌堆</i></div>
      <div class="lane">
        ${duel.played.length
          ? duel.played.map((c, i) => cardFace(c, null, { index: i, small: true })).join("")
          : `<div class="lane-empty">Play cards here · 出牌区<br><small>Chain the same suit for 连击 combo +2 per link</small></div>`}
      </div>
      <div class="combo-meter ${duel.chain > 1 ? "hot" : ""}" aria-label="Combo chain ${duel.chain}">
        <span class="combo-title">连击 COMBO</span>
        <span class="combo-value">${duel.chain > 0 ? `×${duel.chain}` : "—"}</span>
        <span class="combo-suit">${chainSuit ? `${suitIcon(chainSuit.id, 26)} ${chainSuit.cn} ${chainSuit.name}` : "play a card to start a chain"}</span>
        ${duel.chain > 0 ? `<span class="combo-next">next ${chainSuit.cn} card +${duel.chain * 2}</span>` : ""}
      </div>
      <div class="pile" title="Discard pile"><span class="pile-card dim">${cardBack()}</span><b>${duel.discardPile.length}</b><i>discard 弃牌</i></div>
    </div>

    <p class="log-line" role="status">${esc(duel.log)}</p>

    <div class="player-row">
      <div class="duelist player" id="player-panel">
        ${portrait("player", 78)}
        <div class="duelist-info">
          <div class="duelist-name">Ah Zhen <span>阿珍 · you</span></div>
          ${hpBar(duel.player.hp, duel.player.shield, "player")}
          ${steamPips(duel.steam)}
        </div>
      </div>
      <div class="hand" role="group" aria-label="Your hand">
        ${duel.hand.map((c, i) => cardFace(c, duel, { selected: ui.selectedUid === c.uid, index: i })).join("")}
      </div>
      <div class="turn-box">
        <span class="turn-num">Turn ${duel.turn} · 第${duel.turn}回合</span>
        <button type="button" class="end-turn" id="end-turn">End Turn ⏎<small>Space · 结束回合</small></button>
        <span class="hint-line">Click / 1–5 play · <b>D</b> discard for +1 ♨</span>
      </div>
    </div>
  </section>`;
}
