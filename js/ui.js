import { assetUrl } from './config.js?v=7d4be6552d';
import { sessionEntered, markEntered, isOwnRank } from './store.js?v=7d4be6552d';
import { safeLocal, currentLocal } from './nav-target.js?v=7d4be6552d';
import { initialsCell } from './wall.js?v=7d4be6552d';
export const resting = '지금은 순위를 볼 수 없어요';
export function requireEntry() {
  if (sessionEntered()) return true;
  // 게임을 짚은 주소(study.html?g= · home.html?game=)는 첫 화면을 건너뛰고 바로 연다.
  const q = new URLSearchParams(location.search);
  if (q.get('g') || q.get('game')) { markEntered(); return true; }
  try { sessionStorage.setItem('gf:next',currentLocal(location)); } catch { /* 막힌 탭 저장소에서는 대문으로 간다. */ }
  location.replace('index.html'); return false;
}
export function takeNext() {
  try { const target=safeLocal(sessionStorage.getItem('gf:next'));sessionStorage.removeItem('gf:next');return target??'home.html'; }
  catch { return 'home.html'; }
}
export function rememberFrom() {
  try { sessionStorage.setItem('gf:from',currentLocal(location)); } catch { /* 기록할 수 없으면 나갈 때 대문으로 간다. */ }
}
export function backTarget() {
  try { return safeLocal(sessionStorage.getItem('gf:from'))??'home.html'; } catch { return 'home.html'; }
}
export function el(tag, text, attrs = {}) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = text;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}
export function button(text, test, action) {
  const node = el('button', text, { type: 'button', 'data-test': test });
  node.addEventListener('click', action); return node;
}
export function link(text, path, test) { return el('a', text, { href: path, class: 'link-button', 'data-test': test }); }
export async function readData(path) {
  // 빌드가 HTML에 심어 둔 자료가 있으면 그것을 읽는다. 받아 오기를 기다리지 않으니
  // 첫 그림이 이미 다 채워진 화면이라 내용이 자라면서 아래를 밀어내지 않는다.
  const inline = document.querySelector(`script[type="application/json"][data-gf-data="${path}"]`);
  if (inline) return JSON.parse(inline.textContent);
  const response = await fetch(assetUrl(path));
  if (!response.ok) throw new Error('자료를 불러오지 못했어요');
  return response.json();
}
export function pageError(error) {
  const main = document.querySelector('main');
  main.replaceChildren(el('p', '자료를 불러오지 못했어요. 다시 열어 주세요.', { role: 'alert', 'data-test': 'page-error' }), link('홈으로', 'home.html', 'home'));
  console.error(error);
}
export function modal(test, title) {
  const dialog = el('dialog', null, { 'data-test': test, 'aria-label': title });
  dialog.append(el('h2', title)); document.body.append(dialog); return dialog;
}
// 순위 점수 글: 게임이 ranking.unit을 'cm'로 두면 키로(7cm · 7m 23cm, 눈사람 12-09), 다른 글이면 수 + 그 글, 없으면 수 + 끝말(기본 「점」)
export function scoreText(game, n, end = '점') {
  const v = Math.round(Number(n));
  if (game?.ranking?.unit === 'cm') return v < 100 ? `${v}cm` : `${Math.floor(v / 100)}m ${String(v % 100).padStart(2, '0')}cm`;
  if (game?.ranking?.unit) return v.toLocaleString('ko-KR') + game.ranking.unit;   // 그 밖의 끝말(생태계 디펜더스 「웨이브」, 12-11)
  return Number(n).toLocaleString('ko-KR') + end;
}
export function rankRows(parent, rows, { game, play } = {}) {
  parent.replaceChildren();
  if (!rows.length) { parent.append(el('p', '아직 기록이 없어요')); return; }
  for (const row of rows.slice(0, 5)) {
    const line = el('span', '', { class: 'anonymous-rank' });
    line.append(el('b', `${row.rank}등`, { class: `rank-n r${row.rank}` }), initialsCell(row.tag), el('span', `${Number(row.score).toLocaleString('ko-KR')}점`));
    if (isOwnRank(game, play, row)) { line.append(el('small', '내 기록')); line.dataset.test = 'rank-mine'; line.classList.add('mine'); }
    parent.append(line);
  }
}
